#!/bin/bash
# =============================================================================
# FitQuest 健康检查脚本 — 检查所有服务的运行状态和 HTTP 端点
#
# 用法:
#   ./scripts/health-check.sh           # 检查所有服务
#   ./scripts/health-check.sh --json    # JSON 格式输出（适合程序化调用）
#   ./scripts/health-check.sh --quiet   # 仅输出异常服务
#
# 检查项:
#   - Docker 容器状态（通过 docker compose ps）
#   - HTTP 健康端点响应（通过 curl）
#   - 数据库连通性（通过后端 /health 间接验证）
#
# 依赖:
#   - Docker 和 Docker Compose
#   - curl
# =============================================================================

set -euo pipefail

# ---------------------------------------------------------------------------
# 配置区
# ---------------------------------------------------------------------------
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
PROJECT_DIR="${PROJECT_DIR:-/opt/fitquest}"
CURL_TIMEOUT="${CURL_TIMEOUT:-5}"

# 服务定义：服务名 → HTTP 健康检查 URL
declare -A SERVICE_HEALTH_URLS=(
    ["admin-backend"]="http://127.0.0.1:3001/health"
    ["miniapp-backend"]="http://127.0.0.1:3002/health"
    ["mysql"]=""  # MySQL 通过 docker healthcheck 验证，不需要 HTTP
)

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# 状态计数
PASS_COUNT=0
FAIL_COUNT=0
WARN_COUNT=0

# 输出模式
OUTPUT_MODE="text"  # text | json | quiet

# ---------------------------------------------------------------------------
# 工具函数
# ---------------------------------------------------------------------------
print_divider() {
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

print_header() {
    echo ""
    echo -e "${CYAN}╔══════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║       FitQuest 服务健康检查报告                  ║${NC}"
    echo -e "${CYAN}║       $(date '+%Y-%m-%d %H:%M:%S')                         ║${NC}"
    echo -e "${CYAN}╚══════════════════════════════════════════════════╝${NC}"
    echo ""
}

# 检查 Docker 容器状态
check_container_status() {
    local service="$1"

    # 获取容器状态
    local status
    status=$(docker compose -f "$COMPOSE_FILE" ps --format json "$service" 2>/dev/null | head -1 || echo "")

    if [[ -z "$status" ]]; then
        if [[ "$OUTPUT_MODE" == "json" ]]; then
            echo "{\"service\":\"$service\",\"status\":\"not_found\",\"healthy\":false}"
        elif [[ "$OUTPUT_MODE" == "quiet" ]]; then
            echo -e "${RED}[✗]${NC} $service: 容器未找到"
        else
            echo -e "  ${RED}[✗]${NC} $service: ${RED}容器未找到或未运行${NC}"
        fi
        FAIL_COUNT=$((FAIL_COUNT + 1))
        return 1
    fi

    # 解析状态
    local state health
    state=$(echo "$status" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('State','unknown'))" 2>/dev/null || echo "unknown")
    health=$(echo "$status" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('Health','unknown'))" 2>/dev/null || echo "unknown")

    # 备选：用 docker inspect 获取健康状态
    if [[ "$health" == "unknown" ]]; then
        local container_id
        container_id=$(docker compose -f "$COMPOSE_FILE" ps -q "$service" 2>/dev/null || echo "")
        if [[ -n "$container_id" ]]; then
            health=$(docker inspect --format='{{if .State.Health}}{{.State.Health.Status}}{{else}}no-healthcheck{{end}}' "$container_id" 2>/dev/null || echo "unknown")
        fi
    fi

    case "$health" in
        healthy)
            if [[ "$OUTPUT_MODE" == "json" ]]; then
                echo "{\"service\":\"$service\",\"status\":\"$state\",\"health\":\"$health\",\"healthy\":true}"
            elif [[ "$OUTPUT_MODE" != "quiet" ]]; then
                echo -e "  ${GREEN}[✓]${NC} $service: 运行中 (${GREEN}$health${NC})"
            fi
            PASS_COUNT=$((PASS_COUNT + 1))
            return 0
            ;;
        starting|health:starting)
            if [[ "$OUTPUT_MODE" == "json" ]]; then
                echo "{\"service\":\"$service\",\"status\":\"$state\",\"health\":\"$health\",\"healthy\":false}"
            elif [[ "$OUTPUT_MODE" == "quiet" ]]; then
                echo -e "${YELLOW}[!]${NC} $service: 启动中"
            else
                echo -e "  ${YELLOW}[!]${NC} $service: 运行中 (${YELLOW}$health${NC})"
            fi
            WARN_COUNT=$((WARN_COUNT + 1))
            return 1
            ;;
        no-healthcheck)
            if [[ "$state" == "running" ]]; then
                if [[ "$OUTPUT_MODE" == "json" ]]; then
                    echo "{\"service\":\"$service\",\"status\":\"$state\",\"health\":\"no-healthcheck\",\"healthy\":true}"
                elif [[ "$OUTPUT_MODE" != "quiet" ]]; then
                    echo -e "  ${GREEN}[✓]${NC} $service: 运行中 (无健康检查)"
                fi
                PASS_COUNT=$((PASS_COUNT + 1))
                return 0
            fi
            ;;
        *)
            if [[ "$OUTPUT_MODE" == "json" ]]; then
                echo "{\"service\":\"$service\",\"status\":\"$state\",\"health\":\"$health\",\"healthy\":false}"
            elif [[ "$OUTPUT_MODE" == "quiet" ]]; then
                echo -e "${RED}[✗]${NC} $service: 异常 ($health)"
            else
                echo -e "  ${RED}[✗]${NC} $service: 运行中 (${RED}$health${NC})"
            fi
            FAIL_COUNT=$((FAIL_COUNT + 1))
            return 1
            ;;
    esac
}

# 检查 HTTP 健康端点
check_http_health() {
    local service="$1"
    local url="${SERVICE_HEALTH_URLS[$service]:-}"

    if [[ -z "$url" ]]; then
        # 没有 HTTP 健康检查 URL（如 MySQL）
        return 0
    fi

    local http_code
    http_code=$(curl -s -o /dev/null -w "%{http_code}" --max-time "$CURL_TIMEOUT" "$url" 2>/dev/null || echo "000")

    if [[ "$http_code" == "200" ]]; then
        if [[ "$OUTPUT_MODE" == "text" ]]; then
            echo -e "    ${GREEN}[✓]${NC} HTTP $url → ${GREEN}$http_code${NC}"
        fi
        return 0
    else
        if [[ "$OUTPUT_MODE" == "json" ]]; then
            echo "{\"service\":\"$service\",\"endpoint\":\"$url\",\"http_code\":$http_code,\"healthy\":false}"
        elif [[ "$OUTPUT_MODE" == "quiet" ]]; then
            echo -e "${RED}[✗]${NC} $service: HTTP $url → $http_code"
        else
            echo -e "    ${RED}[✗]${NC} HTTP $url → ${RED}$http_code${NC}"
        fi
        FAIL_COUNT=$((FAIL_COUNT + 1))
        return 1
    fi
}

# ---------------------------------------------------------------------------
# 磁盘使用检查
# ---------------------------------------------------------------------------
check_disk_usage() {
    if [[ "$OUTPUT_MODE" == "json" ]]; then
        return
    fi

    echo ""
    print_divider
    echo -e "${BLUE}磁盘使用情况:${NC}"

    # 备份目录
    if [[ -d "$PROJECT_DIR/backups" ]]; then
        local backup_size
        backup_size=$(du -sh "$PROJECT_DIR/backups" 2>/dev/null | cut -f1)
        echo -e "  备份目录: $backup_size"
    fi

    # Docker 卷
    local volume_size
    volume_size=$(docker system df -v 2>/dev/null | grep -A1 "VOLUME NAME" | tail -1 | awk '{print $3, $4}' || echo "N/A")
    echo -e "  Docker 卷: $volume_size"

    # 系统磁盘
    echo ""
    df -h / 2>/dev/null | tail -1 | awk '{printf "  系统磁盘: %s / %s (已用: %s)\n", $3, $2, $5}'
}

# ---------------------------------------------------------------------------
# 快速恢复建议
# ---------------------------------------------------------------------------
print_recovery_tips() {
    if [[ $FAIL_COUNT -gt 0 ]]; then
        echo ""
        print_divider
        echo -e "${RED}故障恢复建议:${NC}"
        echo ""
        echo "  1. 查看服务日志:"
        echo "     docker compose -f $COMPOSE_FILE logs --tail=50 <服务名>"
        echo ""
        echo "  2. 重启故障服务:"
        echo "     docker compose -f $COMPOSE_FILE up -d --no-deps <服务名>"
        echo ""
        echo "  3. 全部重启（保留数据）:"
        echo "     docker compose -f $COMPOSE_FILE up -d --force-recreate"
        echo ""
        echo "  4. 回滚到上一版本:"
        echo "     ./scripts/rollback.sh <服务名>"
        echo ""
        echo "  5. 查看数据库状态:"
        echo "     docker compose -f $COMPOSE_FILE exec mysql mysql -u root -p -e 'SHOW STATUS;'"
    fi
}

# ---------------------------------------------------------------------------
# 主入口
# ---------------------------------------------------------------------------
main() {
    # 解析参数
    for arg in "$@"; do
        case "$arg" in
            --json)  OUTPUT_MODE="json" ;;
            --quiet) OUTPUT_MODE="quiet" ;;
        esac
    done

    cd "$PROJECT_DIR"

    # JSON 模式头部
    if [[ "$OUTPUT_MODE" == "json" ]]; then
        echo '{"timestamp":"'"$(date -Iseconds)"'","results":['
        local first=true
    else
        print_header
        print_divider
        echo -e "${BLUE}[1/2] Docker 容器状态:${NC}"
        echo ""
    fi

    # 遍历所有服务
    local json_items=()
    for service in "${!SERVICE_HEALTH_URLS[@]}"; do
        if [[ "$OUTPUT_MODE" == "json" ]]; then
            local result
            result=$(check_container_status "$service")
            json_items+=("$result")
        else
            check_container_status "$service"
        fi
    done

    # JSON 模式：输出容器检查结果
    if [[ "$OUTPUT_MODE" == "json" ]]; then
        local first=true
        for item in "${json_items[@]}"; do
            if [[ "$first" == true ]]; then first=false; else echo -n ","; fi
            echo -n "$item"
        done
        echo '],"http_checks":['
    fi

    # HTTP 健康检查
    if [[ "$OUTPUT_MODE" != "json" ]]; then
        echo ""
        print_divider
        echo -e "${BLUE}[2/2] HTTP 健康端点检查:${NC}"
        echo ""
    fi

    local http_json_items=()
    for service in "${!SERVICE_HEALTH_URLS[@]}"; do
        local url="${SERVICE_HEALTH_URLS[$service]:-}"
        if [[ -n "$url" ]]; then
            if [[ "$OUTPUT_MODE" == "json" ]]; then
                local http_code
                http_code=$(curl -s -o /dev/null -w "%{http_code}" --max-time "$CURL_TIMEOUT" "$url" 2>/dev/null || echo "000")
                if [[ "$first" == true ]]; then first=false; else echo -n ","; fi
                echo -n "{\"service\":\"$service\",\"endpoint\":\"$url\",\"http_code\":$http_code,\"healthy\":$([[ "$http_code" == "200" ]] && echo "true" || echo "false")}"
            else
                check_http_health "$service"
            fi
        fi
    done

    # JSON 模式结尾
    if [[ "$OUTPUT_MODE" == "json" ]]; then
        echo '],"summary":{"pass":'"$PASS_COUNT"',"fail":'"$FAIL_COUNT"',"warn":'"$WARN_COUNT"'}}'
        exit $FAIL_COUNT
    fi

    # 磁盘检查
    check_disk_usage

    # 汇总
    echo ""
    print_divider
    echo ""
    local total=$((PASS_COUNT + FAIL_COUNT + WARN_COUNT))

    if [[ $FAIL_COUNT -eq 0 && $WARN_COUNT -eq 0 ]]; then
        echo -e "  ${GREEN}╔══════════════════════════════════════════════╗${NC}"
        echo -e "  ${GREEN}║  ✅ 所有服务健康 ($PASS_COUNT/$total)                    ║${NC}"
        echo -e "  ${GREEN}╚══════════════════════════════════════════════╝${NC}"
    elif [[ $FAIL_COUNT -eq 0 ]]; then
        echo -e "  ${YELLOW}╔══════════════════════════════════════════════╗${NC}"
        echo -e "  ${YELLOW}║  ⚠️  部分服务启动中 (通过: $PASS_COUNT, 警告: $WARN_COUNT)     ║${NC}"
        echo -e "  ${YELLOW}╚══════════════════════════════════════════════╝${NC}"
    else
        echo -e "  ${RED}╔══════════════════════════════════════════════╗${NC}"
        echo -e "  ${RED}║  🚨 存在故障服务! (通过: $PASS_COUNT, 失败: $FAIL_COUNT)     ║${NC}"
        echo -e "  ${RED}╚══════════════════════════════════════════════╝${NC}"
    fi

    echo ""
    echo -e "  通过: ${GREEN}$PASS_COUNT${NC}  ⚠️ 警告: ${YELLOW}$WARN_COUNT${NC}  🚨 失败: ${RED}$FAIL_COUNT${NC}"

    # 故障恢复建议
    print_recovery_tips

    echo ""

    # 退出码：有失败则非 0
    if [[ $FAIL_COUNT -gt 0 ]]; then
        exit 1
    fi
}

main "$@"
