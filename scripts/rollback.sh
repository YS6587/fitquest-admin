#!/bin/bash
# =============================================================================
# FitQuest 回滚脚本 — 将指定服务回滚到 previous 版本
#
# 用法:
#   ./scripts/rollback.sh [admin-backend|miniapp-backend|admin-frontend]
#
# 回滚策略:
#   - 后端服务：使用部署前自动备份的 previous 标签镜像
#   - 前端：从 git 历史检出并重新构建
#
# 依赖:
#   - Docker 和 Docker Compose
#   - git（前端回滚需要）
# =============================================================================

set -euo pipefail

# ---------------------------------------------------------------------------
# 配置区
# ---------------------------------------------------------------------------
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
PROJECT_DIR="${PROJECT_DIR:-/opt/fitquest}"
HEALTH_CHECK_TIMEOUT="${HEALTH_CHECK_TIMEOUT:-30}"
HEALTH_CHECK_INTERVAL="${HEALTH_CHECK_INTERVAL:-3}"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# ---------------------------------------------------------------------------
# 工具函数
# ---------------------------------------------------------------------------
log_step() { echo -e "${BLUE}[$(date '+%H:%M:%S')]${NC} $1"; }
log_ok()   { echo -e "${GREEN}[✓]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[!]${NC} $1"; }
log_err()  { echo -e "${RED}[✗]${NC} $1"; }

health_check() {
    local url="$1"
    local service_name="$2"
    local elapsed=0

    log_step "对 $service_name 执行健康检查 ($url)..."
    while [[ $elapsed -lt $HEALTH_CHECK_TIMEOUT ]]; do
        if curl -sf -o /dev/null "$url" 2>/dev/null; then
            log_ok "$service_name 健康检查通过"
            return 0
        fi
        sleep "$HEALTH_CHECK_INTERVAL"
        elapsed=$((elapsed + HEALTH_CHECK_INTERVAL))
        echo -n "."
    done
    echo ""
    log_err "$service_name 健康检查失败"
    return 1
}

# ---------------------------------------------------------------------------
# 回滚：管理后台后端
# ---------------------------------------------------------------------------
rollback_admin_backend() {
    log_step "========== 回滚管理后台后端 =========="

    local tag="${1:-previous}"

    # 检查 previous 镜像是否存在
    if ! docker image inspect "fitquest-admin-backend:${tag}" &>/dev/null; then
        log_err "没有找到 fitquest-admin-backend:${tag} 镜像！"
        log_err "无法执行回滚。请确认部署时已自动备份镜像。"
        log_err ""
        log_err "可用的镜像:"
        docker images | grep -i "fitquest-admin" || echo "  (无)"
        exit 1
    fi

    log_step "使用镜像 fitquest-admin-backend:${tag} 进行回滚..."

    # 停止当前容器
    docker compose -f "$COMPOSE_FILE" stop admin-backend

    # 将 previous 镜像标记为 latest（docker-compose 中 image: 字段指定的名称）
    docker tag "fitquest-admin-backend:${tag}" "fitquest-admin-backend:latest"

    # 启动回滚版本（--no-build 确保使用已存在的镜像，不会重新构建）
    log_step "启动回滚版本..."
    docker compose -f "$COMPOSE_FILE" up -d --no-deps --no-build admin-backend

    sleep 5

    # 健康检查
    if health_check "http://127.0.0.1:3001/health" "admin-backend（回滚后）"; then
        log_ok "管理后台后端回滚成功"
    else
        log_err "回滚后健康检查失败，请立即人工排查!"
        docker compose -f "$COMPOSE_FILE" logs --tail=50 admin-backend
        exit 1
    fi
}

# ---------------------------------------------------------------------------
# 回滚：微信小程序后端
# ---------------------------------------------------------------------------
rollback_miniapp_backend() {
    log_step "========== 回滚微信小程序后端 =========="

    local tag="${1:-previous}"

    if ! docker image inspect "fitquest-miniapp-backend:${tag}" &>/dev/null; then
        log_err "没有找到 fitquest-miniapp-backend:${tag} 镜像！"
        log_err "无法执行回滚。"
        log_err ""
        log_err "可用的镜像:"
        docker images | grep -i "fitquest-miniapp" || echo "  (无)"
        exit 1
    fi

    log_step "使用镜像 fitquest-miniapp-backend:${tag} 进行回滚..."

    docker compose -f "$COMPOSE_FILE" stop miniapp-backend
    docker tag "fitquest-miniapp-backend:${tag}" "fitquest-miniapp-backend:latest"
    docker compose -f "$COMPOSE_FILE" up -d --no-deps --no-build miniapp-backend

    sleep 5

    if health_check "http://127.0.0.1:3002/health" "miniapp-backend（回滚后）"; then
        log_ok "小程序后端回滚成功"
    else
        log_err "回滚后健康检查失败，请立即人工排查!"
        docker compose -f "$COMPOSE_FILE" logs --tail=50 miniapp-backend
        exit 1
    fi
}

# ---------------------------------------------------------------------------
# 回滚：管理后台前端（从 git 回退）
# ---------------------------------------------------------------------------
rollback_admin_frontend() {
    log_step "========== 回滚管理后台前端 =========="

    local ref="${1:-HEAD~1}"

    if [[ ! -d "$PROJECT_DIR/admin-frontend" ]]; then
        log_err "前端项目目录不存在: $PROJECT_DIR/admin-frontend"
        exit 1
    fi

    log_step "回退到 git ref: $ref ..."
    (
        cd "$PROJECT_DIR/admin-frontend"

        # 保存当前工作区
        git stash 2>/dev/null || true

        # 检出指定版本
        git checkout "$ref" || {
            log_err "git checkout $ref 失败"
            exit 1
        }

        # 重新构建
        log_step "重新构建前端..."
        npm ci 2>/dev/null || npm install
        npm run build

        # 原子替换
        log_step "替换 dist 目录..."
        rsync -a --delete dist/ /opt/fitquest/admin-frontend/dist/
    )

    # 验证
    if [[ -f "/opt/fitquest/admin-frontend/dist/index.html" ]]; then
        log_ok "管理后台前端回滚成功"
    else
        log_err "前端回滚异常，请检查"
        exit 1
    fi
}

# ---------------------------------------------------------------------------
# 交互式确认
# ---------------------------------------------------------------------------
confirm_rollback() {
    local service="$1"
    echo ""
    echo -e "${RED}╔══════════════════════════════════════════════════╗${NC}"
    echo -e "${RED}║  ⚠️  警告：即将回滚 $service                     ║${NC}"
    echo -e "${RED}║  此操作将中断服务 2-5 秒                         ║${NC}"
    echo -e "${RED}╚══════════════════════════════════════════════════╝${NC}"
    echo ""
    read -r -p "确认回滚？输入 yes 继续: " confirmation
    if [[ "$confirmation" != "yes" ]]; then
        echo "回滚已取消"
        exit 0
    fi
}

# ---------------------------------------------------------------------------
# 主入口
# ---------------------------------------------------------------------------
main() {
    local service="${1:-}"
    local tag="${2:-previous}"

    if [[ -z "$service" ]]; then
        echo "用法: $0 [admin-backend|miniapp-backend|admin-frontend] [镜像标签/版本号]"
        echo ""
        echo "  admin-backend     回滚管理后台后端（默认使用 previous 标签镜像）"
        echo "  miniapp-backend   回滚微信小程序后端"
        echo "  admin-frontend    回滚管理后台前端（默认从 git HEAD~1 检出）"
        echo ""
        echo "示例:"
        echo "  $0 admin-backend                    # 回滚到自动备份的 previous 版本"
        echo "  $0 admin-backend v1.2.0             # 回滚到指定标签版本"
        echo "  $0 admin-frontend HEAD~3            # 回滚前端到 3 个版本前"
        exit 1
    fi

    cd "$PROJECT_DIR"

    # 交互式确认（防止误操作）
    confirm_rollback "$service"

    case "$service" in
        admin-backend)
            rollback_admin_backend "$tag"
            ;;
        miniapp-backend)
            rollback_miniapp_backend "$tag"
            ;;
        admin-frontend)
            rollback_admin_frontend "$tag"
            ;;
        *)
            log_err "未知服务: $service"
            echo "可用选项: admin-backend, miniapp-backend, admin-frontend"
            exit 1
            ;;
    esac

    echo ""
    echo -e "${YELLOW}╔══════════════════════════════════════════════════╗${NC}"
    echo -e "${YELLOW}║        🔄 回滚流程完成                           ║${NC}"
    echo -e "${YELLOW}╚══════════════════════════════════════════════════╝${NC}"
    echo ""
    log_step "当前服务状态:"
    docker compose -f "$COMPOSE_FILE" ps
}

main "$@"
