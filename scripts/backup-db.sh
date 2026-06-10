#!/bin/bash
# =============================================================================
# FitQuest 数据库备份脚本
#
# 用法:
#   ./scripts/backup-db.sh               # 手动执行备份
#   或通过 crontab 定时执行:
#   0 3 * * * /opt/fitquest/scripts/backup-db.sh >> /opt/fitquest/logs/backup.log 2>&1
#
# 功能:
#   - 使用 mysqldump 导出 MySQL 数据库
#   - gzip 压缩备份文件
#   - 保存到 backups/ 目录
#   - 自动删除 30 天前的旧备份
#   - 备份文件命名: fitquest_YYYY-MM-DD_HHmmss.sql.gz
#
# 依赖:
#   - Docker 和 Docker Compose（用于 exec 进 MySQL 容器）
#   - gzip
# =============================================================================

set -euo pipefail

# ---------------------------------------------------------------------------
# 配置区
# ---------------------------------------------------------------------------
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
PROJECT_DIR="${PROJECT_DIR:-/opt/fitquest}"
MYSQL_SERVICE="${MYSQL_SERVICE:-mysql}"
MYSQL_CONTAINER="${MYSQL_CONTAINER:-fitquest-mysql-prod}"
BACKUP_DIR="${BACKUP_DIR:-$PROJECT_DIR/backups}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"  # 保留多少天的备份

# 数据库连接信息（从环境变量或 .env.production 读取）
DB_NAME="${DB_NAME:-fitness_gamification}"
DB_USER="${DB_USER:-root}"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# ---------------------------------------------------------------------------
# 工具函数
# ---------------------------------------------------------------------------
log_step() { echo -e "${BLUE}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1"; }
log_ok()   { echo -e "${GREEN}[✓]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[!]${NC} $1"; }
log_err()  { echo -e "${RED}[✗]${NC} $1"; }

# ---------------------------------------------------------------------------
# 主逻辑
# ---------------------------------------------------------------------------
main() {
    log_step "========== FitQuest 数据库备份开始 =========="

    # 切换到项目目录
    cd "$PROJECT_DIR"

    # 创建备份目录
    mkdir -p "$BACKUP_DIR"

    # 生成备份文件名
    local timestamp
    timestamp=$(date +%Y-%m-%d_%H%M%S)
    local backup_file="${BACKUP_DIR}/fitquest_${timestamp}.sql"
    local backup_gz="${backup_file}.gz"

    # 检测 MySQL 容器是否在运行
    log_step "检查 MySQL 容器状态..."
    if ! docker compose -f "$COMPOSE_FILE" ps --status running "$MYSQL_SERVICE" 2>/dev/null | grep -q "Up"; then
        # 备选：直接检查容器名称
        if ! docker ps --format '{{.Names}}' | grep -q "$MYSQL_CONTAINER"; then
            log_err "MySQL 容器未运行！无法执行备份。"
            log_err "请先启动: docker compose -f $COMPOSE_FILE up -d mysql"
            exit 1
        fi
    fi

    # 确定容器名称
    local container
    container=$(docker compose -f "$COMPOSE_FILE" ps -q "$MYSQL_SERVICE" 2>/dev/null || echo "")
    if [[ -z "$container" ]]; then
        # 尝试通过容器名查找
        container=$(docker ps --format '{{.ID}}' --filter "name=$MYSQL_CONTAINER" | head -1)
    fi

    if [[ -z "$container" ]]; then
        log_err "无法定位 MySQL 容器，备份失败"
        exit 1
    fi

    # 执行 mysqldump
    log_step "正在导出数据库 $DB_NAME ..."
    # 从 docker-compose 环境变量中读取密码
    # 如果能从 .env.production 读取则使用，否则尝试从容器环境变量获取
    local db_password="${DB_PASSWORD:-}"
    if [[ -z "$db_password" ]]; then
        # 尝试从 .env.production 读取
        if [[ -f "$PROJECT_DIR/.env.production" ]]; then
            db_password=$(grep -E '^DB_PASSWORD=' "$PROJECT_DIR/.env.production" | cut -d'=' -f2- | tr -d '"' | tr -d "'" || true)
        fi
    fi

    if [[ -z "$db_password" ]]; then
        log_err "无法获取数据库密码。请确保 .env.production 中存在 DB_PASSWORD 变量。"
        exit 1
    fi

    if docker exec "$container" mysqldump \
        -u "$DB_USER" \
        -p"$db_password" \
        --single-transaction \
        --routines \
        --triggers \
        --events \
        --hex-blob \
        "$DB_NAME" > "$backup_file" 2>/tmp/fitquest_backup_err.log; then

        # 压缩备份文件
        log_step "压缩备份文件..."
        gzip -f "$backup_file"

        # 显示备份文件信息
        local backup_size
        backup_size=$(du -h "$backup_gz" | cut -f1)
        log_ok "备份完成: $backup_gz (大小: $backup_size)"
    else
        log_err "mysqldump 执行失败！"
        if [[ -f /tmp/fitquest_backup_err.log ]]; then
            log_err "错误信息: $(cat /tmp/fitquest_backup_err.log)"
            rm -f /tmp/fitquest_backup_err.log
        fi
        rm -f "$backup_file"
        exit 1
    fi

    # ---------------------------------------------------------------------------
    # 清理旧备份：删除 N 天前的备份文件
    # ---------------------------------------------------------------------------
    log_step "清理 ${RETENTION_DAYS} 天前的旧备份..."
    local deleted_count=0
    while IFS= read -r old_file; do
        if [[ -n "$old_file" && -f "$old_file" ]]; then
            rm -f "$old_file"
            log_warn "已删除旧备份: $(basename "$old_file")"
            deleted_count=$((deleted_count + 1))
        fi
    done < <(find "$BACKUP_DIR" -name "fitquest_*.sql.gz" -mtime +"$RETENTION_DAYS" -type f 2>/dev/null || true)

    if [[ $deleted_count -eq 0 ]]; then
        log_ok "没有需要清理的旧备份"
    else
        log_ok "已清理 ${deleted_count} 个旧备份文件"
    fi

    # ---------------------------------------------------------------------------
    # 汇总报告
    # ---------------------------------------------------------------------------
    echo ""
    log_step "========== 备份汇总 =========="
    log_ok "备份文件: $backup_gz"
    log_ok "备份大小: $backup_size"
    log_ok "当前备份数量: $(find "$BACKUP_DIR" -name "fitquest_*.sql.gz" -type f 2>/dev/null | wc -l)"

    # 显示磁盘使用情况
    local backup_disk_usage
    backup_disk_usage=$(du -sh "$BACKUP_DIR" 2>/dev/null | cut -f1)
    log_step "备份目录总大小: $backup_disk_usage"

    echo ""
    echo -e "${GREEN}╔══════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║          ✅ 数据库备份完成                        ║${NC}"
    echo -e "${GREEN}╚══════════════════════════════════════════════════╝${NC}"
}

main "$@"
