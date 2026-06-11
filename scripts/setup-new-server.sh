#!/bin/bash
# =============================================================================
# FitQuest 新服务器初始化脚本
#
# 用途：在新购买的 Ubuntu 24.04 LTS 服务器上，一键完成所有初始化配置
#
# 用法：
#   1. SSH 登录新服务器
#   2. 复制此脚本到服务器
#   3. chmod +x setup-new-server.sh
#   4. ./setup-new-server.sh
#
# 执行完成后：
#   - Docker 和 Docker Compose 已安装
#   - 防火墙已配置（开放22/80/443）
#   - 部署目录已创建
#   - SSH密钥已生成（用于GitHub Actions）
#   - Nginx 已安装
#   - 自动备份脚本已配置
# =============================================================================

set -euo pipefail

# ---------------------------------------------------------------------------
# 颜色输出
# ---------------------------------------------------------------------------
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_step() { echo -e "${BLUE}[$(date '+%H:%M:%S')]${NC} $1"; }
log_ok()   { echo -e "${GREEN}[✓]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[!]${NC} $1"; }
log_err()  { echo -e "${RED}[✗]${NC} $1"; }

# ---------------------------------------------------------------------------
# 配置区（按需修改）
# ---------------------------------------------------------------------------
PROJECT_DIR="/opt/fitquest"
BACKUP_DIR="/opt/backups"
LOG_DIR="/var/log/fitquest"
DOMAIN_ADMIN="admin.fitquest.cn"    # 备案后修改为你的域名
DOMAIN_API="api.fitquest.cn"        # 备案后修改为你的域名

# ---------------------------------------------------------------------------
# 步骤1：系统更新
# ---------------------------------------------------------------------------
step1_system_update() {
    log_step "步骤1/8：系统更新..."
    apt update && apt upgrade -y
    apt install -y curl wget git vim htop net-tools rsync gzip cron
    log_ok "系统更新完成"
}

# ---------------------------------------------------------------------------
# 步骤2：安装 Docker 和 Docker Compose
# ---------------------------------------------------------------------------
step2_install_docker() {
    log_step "步骤2/8：安装 Docker..."
    
    # 安装 Docker
    curl -fsSL https://get.docker.com | sh
    systemctl enable docker
    systemctl start docker
    
    # 安装 Docker Compose (v2)
    apt install -y docker-compose-plugin
    
    # 验证安装
    docker --version
    docker compose version
    
    log_ok "Docker 安装完成"
}

# ---------------------------------------------------------------------------
# 步骤3：配置防火墙
# ---------------------------------------------------------------------------
step3_firewall() {
    log_step "步骤3/8：配置防火墙..."
    
    ufw default deny incoming
    ufw default allow outgoing
    ufw allow 22/tcp    # SSH
    ufw allow 80/tcp    # HTTP
    ufw allow 443/tcp   # HTTPS
    ufw allow 3001/tcp  # admin-backend（如需外网调试）
    ufw allow 3002/tcp  # miniapp-backend（如需外网调试）
    
    # 交互式确认
    echo "y" | ufw enable
    ufw status
    
    log_ok "防火墙配置完成"
}

# ---------------------------------------------------------------------------
# 步骤4：创建项目目录结构
# ---------------------------------------------------------------------------
step4_create_dirs() {
    log_step "步骤4/8：创建项目目录..."
    
    mkdir -p ${PROJECT_DIR}/{backend,frontend,admin-frontend/dist,nginx,logs,scripts}
    mkdir -p ${BACKUP_DIR}/{db,files}
    mkdir -p ${LOG_DIR}
    
    # 创建日志文件
    touch ${LOG_DIR}/deploy.log
    touch ${LOG_DIR}/health-check.log
    touch ${LOG_DIR}/backup.log
    
    log_ok "目录创建完成"
}

# ---------------------------------------------------------------------------
# 步骤5：生成 SSH 密钥（用于 GitHub Actions）
# ---------------------------------------------------------------------------
step5_ssh_keys() {
    log_step "步骤5/8：生成 SSH 密钥..."
    
    SSH_DIR="/root/.ssh"
    mkdir -p ${SSH_DIR}
    chmod 700 ${SSH_DIR}
    
    # 生成部署专用密钥
    ssh-keygen -t rsa -b 4096 -C "github-actions-deploy" -f ${SSH_DIR}/github_actions_key -N ""
    
    # 添加到 authorized_keys
    cat ${SSH_DIR}/github_actions_key.pub >> ${SSH_DIR}/authorized_keys
    chmod 600 ${SSH_DIR}/authorized_keys
    
    log_ok "SSH 密钥生成完成"
    log_warn "⚠️  请复制以下私钥，添加到 GitHub Secrets 中（SERVER_SSH_KEY）："
    echo ""
    echo "=========================================="
    cat ${SSH_DIR}/github_actions_key
    echo ""
    echo "=========================================="
    echo ""
}

# ---------------------------------------------------------------------------
# 步骤6：安装和配置 Nginx
# ---------------------------------------------------------------------------
step6_nginx() {
    log_step "步骤6/8：安装 Nginx..."
    
    apt install -y nginx
    
    # 创建 Nginx 配置文件
    cat > /etc/nginx/sites-available/fitquest <<'EOF'
# FitQuest Nginx 配置
# 初始配置使用IP地址，备案后替换为域名

server {
    listen 80;
    server_name _;  # 默认服务器，接受任何主机名

    # 管理后台前端静态文件
    location / {
        root /opt/fitquest/admin-frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # 管理后台 API 代理
    location /api/ {
        proxy_pass http://127.0.0.1:3001/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # 小程序 API 代理
    location /miniapp/ {
        proxy_pass http://127.0.0.1:3002/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 健康检查
    location /health {
        access_log off;
        return 200 "OK\n";
        add_header Content-Type text/plain;
    }
}
EOF

    # 启用配置
    ln -sf /etc/nginx/sites-available/fitquest /etc/nginx/sites-enabled/
    rm -f /etc/nginx/sites-enabled/default
    
    # 测试配置
    nginx -t
    
    # 启动 Nginx
    systemctl enable nginx
    systemctl restart nginx
    
    log_ok "Nginx 配置完成"
}

# ---------------------------------------------------------------------------
# 步骤7：配置自动备份
# ---------------------------------------------------------------------------
step7_backup() {
    log_step "步骤7/8：配置自动备份..."
    
    # 创建备份脚本
    cat > ${PROJECT_DIR}/scripts/backup-db.sh <<'EOF'
#!/bin/bash
# 数据库自动备份脚本
BACKUP_DIR="/opt/backups/db"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="fitness_gamification"
BACKUP_FILE="${BACKUP_DIR}/${DB_NAME}_${DATE}.sql"

mkdir -p ${BACKUP_DIR}

# 备份数据库（使用 Docker 容器内的 MySQL）
docker exec fitquest-mysql-prod mysqldump -u root -p${DB_PASSWORD} ${DB_NAME} > ${BACKUP_FILE}

# 压缩备份文件
gzip ${BACKUP_FILE}

# 删除7天前的备份
find ${BACKUP_DIR} -name "*.sql.gz" -mtime +7 -delete

echo "[$(date)] 数据库备份完成: ${BACKUP_FILE}.gz"
EOF

    chmod +x ${PROJECT_DIR}/scripts/backup-db.sh
    
    # 添加 cron 任务（每天凌晨3点备份）
    (crontab -l 2>/dev/null; echo "0 3 * * * /opt/fitquest/scripts/backup-db.sh >> /var/log/fitquest/backup.log 2>&1") | crontab -
    
    log_ok "自动备份配置完成（每天凌晨3点执行）"
}

# ---------------------------------------------------------------------------
# 步骤8：克隆代码仓库
# ---------------------------------------------------------------------------
step8_clone_repos() {
    log_step "步骤8/8：克隆代码仓库..."
    
    cd ${PROJECT_DIR}
    
    # 克隆管理后台代码
    log_step "克隆管理后台代码..."
    git clone https://github.com/YS6587/fitquest-admin.git backend
    
    # 克隆小程序代码
    log_step "克隆小程序后端代码..."
    git clone https://github.com/YS6587/fitquest-backend.git miniapp-backend
    
    # 创建 .env.production 模板
    cat > ${PROJECT_DIR}/backend/.env.production <<EOF
# FitQuest 生产环境配置
# 请根据实际情况修改

# 数据库配置
DB_HOST=mysql
DB_PORT=3306
DB_NAME=fitness_gamification
DB_USER=root
DB_PASSWORD=your_strong_password_here

# JWT 配置
ADMIN_JWT_SECRET=your_admin_jwt_secret_here
MINIAPP_JWT_SECRET=your_miniapp_jwt_secret_here
JWT_EXPIRES_IN=7d

# CORS 配置
ADMIN_CORS_ORIGIN=http://your_server_ip

# AI 配置
AI_PROVIDER=zhipu
AI_MODEL=glm-4.5-air
AI_API_KEY=
AI_API_URL=
EOF

    log_warn "⚠️  请修改 ${PROJECT_DIR}/backend/.env.production 中的密码和密钥！"
    log_ok "代码仓库克隆完成"
}

# ---------------------------------------------------------------------------
# 完成信息
# ---------------------------------------------------------------------------
print_finish() {
    SERVER_IP=$(curl -s ifconfig.me)
    
    echo ""
    echo -e "${GREEN}╔══════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║           🎉 服务器初始化完成！                              ║${NC}"
    echo -e "${GREEN}╚══════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    log_step "服务器信息："
    echo "  - IP 地址: ${SERVER_IP}"
    echo "  - 项目目录: ${PROJECT_DIR}"
    echo "  - 备份目录: ${BACKUP_DIR}"
    echo ""
    log_step "请完成以下操作："
    echo ""
    echo "1️⃣  修改环境变量："
    echo "    vim ${PROJECT_DIR}/backend/.env.production"
    echo "    （修改数据库密码、JWT密钥等）"
    echo ""
    echo "2️⃣  复制 SSH 私钥到 GitHub Secrets："
    echo "    cat /root/.ssh/github_actions_key"
    echo "    然后添加到 GitHub → Settings → Secrets → Actions"
    echo ""
    echo "3️⃣  配置 GitHub Actions Secrets："
    echo "    SERVER_HOST = ${SERVER_IP}"
    echo "    SERVER_USER = root"
    echo "    SERVER_SSH_KEY = （上一步复制的私钥内容）"
    echo ""
    echo "4️⃣  首次部署："
    echo "    cd ${PROJECT_DIR}/backend"
    echo "    docker compose -f docker-compose.prod.yml up -d"
    echo ""
    echo "5️⃣  备案后修改域名："
    echo "    vim /etc/nginx/sites-available/fitquest"
    echo "    将 server_name 改为你的域名"
    echo ""
    log_step "常用命令："
    echo "  查看日志: docker compose -f docker-compose.prod.yml logs -f"
    echo "  重启服务: docker compose -f docker-compose.prod.yml restart"
    echo "  查看状态: docker compose -f docker-compose.prod.yml ps"
    echo "  备份数据库: ${PROJECT_DIR}/scripts/backup-db.sh"
    echo ""
}

# ---------------------------------------------------------------------------
# 主入口
# ---------------------------------------------------------------------------
main() {
    echo -e "${BLUE}╔══════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║     FitQuest 服务器初始化脚本                                ║${NC}"
    echo -e "${BLUE}╚══════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    
    # 检查 root 权限
    if [[ $EUID -ne 0 ]]; then
       log_err "请使用 root 权限运行此脚本（sudo）"
       exit 1
    fi
    
    step1_system_update
    step2_install_docker
    step3_firewall
    step4_create_dirs
    step5_ssh_keys
    step6_nginx
    step7_backup
    step8_clone_repos
    
    print_finish
}

main "$@"
