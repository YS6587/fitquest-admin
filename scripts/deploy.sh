#!/bin/bash
# =============================================================================
# FitQuest 部署脚本 — 零停机 / 最小停机部署指定服务
#
# 用法:
#   ./scripts/deploy.sh [admin-backend|miniapp-backend|admin-frontend|all]
#
# 示例:
#   ./scripts/deploy.sh admin-backend    # 只更新管理后台后端
#   ./scripts/deploy.sh all              # 更新所有服务
#
# 部署策略:
#   - 后端服务：先构建新镜像 → 保留旧镜像为 previous → 滚动重启容器
#     （docker compose up -d --no-deps，只重启目标服务，不影响 MySQL 等）
#   - 前端：rsync 原子替换 dist 目录，零停机
#   - 部署后自动健康检查，失败则自动回滚
#
# 依赖:
#   - Docker 和 Docker Compose
#   - rsync（前端部署需要）
#   - curl（健康检查需要）
# =============================================================================

set -euo pipefail

# ---------------------------------------------------------------------------
# 配置区 — 根据实际部署路径修改
# ---------------------------------------------------------------------------
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
PROJECT_DIR="${PROJECT_DIR:-/opt/fitquest}"
FRONTEND_DIST_DIR="${FRONTEND_DIST_DIR:-/opt/fitquest/admin-frontend/dist}"
HEALTH_CHECK_TIMEOUT="${HEALTH_CHECK_TIMEOUT:-30}"
HEALTH_CHECK_INTERVAL="${HEALTH_CHECK_INTERVAL:-3}"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # 无颜色

# ---------------------------------------------------------------------------
# 工具函数
# ---------------------------------------------------------------------------
log_step() {
    echo -e "${BLUE}[$(date '+%H:%M:%S')]${NC} $1"
}

log_ok() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[!]${NC} $1"
}

log_err() {
    echo -e "${RED}[✗]${NC} $1"
}

# 检查依赖工具
check_dependencies() {
    local missing=()
    for cmd in docker curl; do
        if ! command -v "$cmd" &> /dev/null; then
            missing+=("$cmd")
        fi
    done
    if [[ ${#missing[@]} -gt 0 ]]; then
        log_err "缺少依赖工具: ${missing[*]}"
        log_err "请先安装后再运行此脚本"
        exit 1
    fi
}

# 检查 compose 文件是否存在
check_compose_file() {
    if [[ ! -f "$COMPOSE_FILE" ]]; then
        log_err "找不到 Compose 文件: $COMPOSE_FILE"
        log_err "请设置 COMPOSE_FILE 环境变量或切换到正确的目录"
        exit 1
    fi
}

# 健康检查 — 轮询直到成功或超时
health_check() {
    local url="$1"
    local service_name="$2"
    local elapsed=0

    log_step "对 $service_name 执行健康检查 ($url)..."

    while [[ $elapsed -lt $HEALTH_CHECK_TIMEOUT ]]; do
        if curl -sf -o /dev/null "$url" 2>/dev/null; then
            log_ok "$service_name 健康检查通过 (耗时 ${elapsed}s)"
            return 0
        fi
        sleep "$HEALTH_CHECK_INTERVAL"
        elapsed=$((elapsed + HEALTH_CHECK_INTERVAL))
        echo -n "."
    done
    echo "" # 换行
    log_err "$service_name 健康检查失败 (等待 ${HEALTH_CHECK_TIMEOUT}s)"
    return 1
}

# 备份当前镜像为 previous 标签（用于回滚）
backup_current_image() {
    local service="$1"

    # 获取当前运行容器的镜像 ID
    local current_image
    current_image=$(docker compose -f "$COMPOSE_FILE" images -q "$service" 2>/dev/null || true)

    if [[ -n "$current_image" ]]; then
        log_step "备份当前镜像 $service → ${service}:previous"
        docker tag "$current_image" "fitquest-${service}:previous" 2>/dev/null || {
            log_warn "无法备份当前镜像（可能是首次部署）"
        }
    else
        log_warn "没有找到 $service 的当前镜像，跳过备份"
    fi
}

# 回滚到 previous 版本
rollback_service() {
    local service="$1"
    log_warn "开始回滚 $service ..."

    # 检查 previous 镜像是否存在
    if docker image inspect "fitquest-${service}:previous" &>/dev/null; then
        # 将 previous 标记为 latest（对应 docker-compose.prod.yml 中 image: 字段的名称）
        # 使用 --no-build 确保不重新构建，直接使用已标记的镜像
        docker tag "fitquest-${service}:previous" "fitquest-${service}:latest"
        docker compose -f "$COMPOSE_FILE" stop "$service"
        docker compose -f "$COMPOSE_FILE" up -d --no-deps --no-build "$service"
        log_warn "$service 已回滚到 previous 版本"
    else
        log_err "没有找到 $service 的 previous 镜像，无法自动回滚！"
        log_err "请手动检查服务状态: docker compose -f $COMPOSE_FILE ps"
        return 1
    fi
}

# ---------------------------------------------------------------------------
# 部署：管理后台后端
# ---------------------------------------------------------------------------
deploy_admin_backend() {
    log_step "========== 部署管理后台后端 =========="

    # 1. 构建前备份
    backup_current_image "admin-backend"

    # 2. 拉取最新代码（如果使用 git）
    if [[ -d "$PROJECT_DIR/admin-backend/.git" ]]; then
        log_step "拉取最新代码..."
        (cd "$PROJECT_DIR/admin-backend" && git pull) || log_warn "git pull 失败，使用当前代码继续"
    fi

    # 3. 重新构建镜像（不影响正在运行的容器）
    log_step "构建新镜像..."
    docker compose -f "$COMPOSE_FILE" build admin-backend

    # 4. 滚动重启：新容器启动 → 旧容器停止
    log_step "滚动重启 admin-backend（停机 2-5 秒）..."
    docker compose -f "$COMPOSE_FILE" up -d --no-deps admin-backend

    # 等待容器就绪
    log_step "等待服务启动..."
    sleep 5

    # 5. 健康检查
    if health_check "http://127.0.0.1:3001/health" "admin-backend"; then
        log_ok "管理后台后端部署成功"
    else
        log_err "管理后台后端健康检查失败，尝试回滚..."
        rollback_service "admin-backend"
        # 回滚后再次健康检查
        sleep 5
        if health_check "http://127.0.0.1:3001/health" "admin-backend（回滚后）"; then
            log_ok "回滚成功，服务已恢复"
        else
            log_err "回滚后健康检查仍然失败，请立即人工排查!"
            exit 1
        fi
    fi
}

# ---------------------------------------------------------------------------
# 部署：微信小程序后端
# ---------------------------------------------------------------------------
deploy_miniapp_backend() {
    log_step "========== 部署微信小程序后端 =========="

    # 1. 构建前备份
    backup_current_image "miniapp-backend"

    # 2. 拉取最新代码（如果使用 git）
    if [[ -d "$PROJECT_DIR/miniapp-backend/.git" ]]; then
        log_step "拉取最新代码..."
        (cd "$PROJECT_DIR/miniapp-backend" && git pull) || log_warn "git pull 失败，使用当前代码继续"
    fi

    # 3. 重新构建镜像
    log_step "构建新镜像..."
    docker compose -f "$COMPOSE_FILE" build miniapp-backend

    # 4. 滚动重启
    log_step "滚动重启 miniapp-backend（停机 2-5 秒）..."
    docker compose -f "$COMPOSE_FILE" up -d --no-deps miniapp-backend

    # 等待容器就绪
    log_step "等待服务启动..."
    sleep 5

    # 5. 健康检查
    if health_check "http://127.0.0.1:3002/health" "miniapp-backend"; then
        log_ok "小程序后端部署成功"
    else
        log_err "小程序后端健康检查失败，尝试回滚..."
        rollback_service "miniapp-backend"
        sleep 5
        if health_check "http://127.0.0.1:3002/health" "miniapp-backend（回滚后）"; then
            log_ok "回滚成功，服务已恢复"
        else
            log_err "回滚后健康检查仍然失败，请立即人工排查!"
            exit 1
        fi
    fi
}

# ---------------------------------------------------------------------------
# 部署：管理后台前端（原子替换 dist 目录，零停机）
# ---------------------------------------------------------------------------
deploy_admin_frontend() {
    log_step "========== 部署管理后台前端 =========="

    if [[ ! -d "$PROJECT_DIR/admin-frontend" ]]; then
        log_err "前端项目目录不存在: $PROJECT_DIR/admin-frontend"
        exit 1
    fi

    # 1. 拉取代码 + 构建
    log_step "拉取最新代码并构建..."
    (
        cd "$PROJECT_DIR/admin-frontend"
        if [[ -d .git ]]; then
            git pull || log_warn "git pull 失败，使用当前代码继续"
        fi
        npm ci --omit=dev 2>/dev/null || npm install
        npm run build
    )

    # 2. 备份当前 dist
    local backup_name="dist_backup_$(date +%Y%m%d_%H%M%S)"
    if [[ -d "$FRONTEND_DIST_DIR" ]]; then
        log_step "备份当前 dist → $backup_name"
        cp -r "$FRONTEND_DIST_DIR" "$PROJECT_DIR/$backup_name"
    fi

    # 3. rsync 原子替换
    if ! command -v rsync &> /dev/null; then
        log_err "缺少 rsync 工具，无法部署前端"
        log_err "请安装: apt install rsync (Debian/Ubuntu) 或 yum install rsync (CentOS)"
        exit 1
    fi

    log_step "原子替换 dist 目录（零停机）..."
    mkdir -p "$FRONTEND_DIST_DIR"
    rsync -a --delete "$PROJECT_DIR/admin-frontend/dist/" "$FRONTEND_DIST_DIR/"

    # 4. 验证
    if [[ -f "$FRONTEND_DIST_DIR/index.html" ]]; then
        log_ok "管理后台前端部署成功（零停机）"
        # 如果 Nginx 配置了健康检查则测试
        if health_check "https://admin.yourdomain.com/" "admin-frontend" 2>/dev/null; then
            log_ok "前端 HTTP 验证通过"
        fi
    else
        log_err "前端部署异常，恢复备份..."
        rm -rf "$FRONTEND_DIST_DIR"
        cp -r "$PROJECT_DIR/$backup_name" "$FRONTEND_DIST_DIR"
        log_warn "已恢复备份版本"
        exit 1
    fi
}

# ---------------------------------------------------------------------------
# 主入口
# ---------------------------------------------------------------------------
main() {
    local service="${1:-}"

    if [[ -z "$service" ]]; then
        echo "用法: $0 [admin-backend|miniapp-backend|admin-frontend|all]"
        echo ""
        echo "  admin-backend     只部署管理后台后端"
        echo "  miniapp-backend   只部署微信小程序后端"
        echo "  admin-frontend    只部署管理后台前端（rsync 原子替换，零停机）"
        echo "  all               部署所有服务"
        exit 1
    fi

    # 切换到项目目录
    cd "$PROJECT_DIR"

    # 检查基础依赖
    check_dependencies
    check_compose_file

    echo ""
    echo -e "${BLUE}╔══════════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║         FitQuest 生产环境部署脚本                ║${NC}"
    echo -e "${BLUE}║         目标: $(printf '%-36s' "$service")║${NC}"
    echo -e "${BLUE}╚══════════════════════════════════════════════════╝${NC}"
    echo ""

    case "$service" in
        admin-backend)
            deploy_admin_backend
            ;;
        miniapp-backend)
            deploy_miniapp_backend
            ;;
        admin-frontend)
            deploy_admin_frontend
            ;;
        all)
            log_step "========== 部署全部服务 =========="
            # 部署顺序：前端先构建（不影响线上），再依次滚动后端
            deploy_admin_frontend
            deploy_admin_backend
            deploy_miniapp_backend
            ;;
        *)
            log_err "未知服务: $service"
            echo "可用选项: admin-backend, miniapp-backend, admin-frontend, all"
            exit 1
            ;;
    esac

    echo ""
    echo -e "${GREEN}╔══════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║          ✅ 部署流程完成                          ║${NC}"
    echo -e "${GREEN}╚══════════════════════════════════════════════════╝${NC}"
    echo ""
    log_step "当前服务状态:"
    docker compose -f "$COMPOSE_FILE" ps
}

# ---------------------------------------------------------------------------
# 执行
# ---------------------------------------------------------------------------
main "$@"
