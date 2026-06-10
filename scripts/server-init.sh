#!/bin/bash
# FitQuest 服务器初始化脚本
# 在服务器上执行此脚本

set -e

echo "=========================================="
echo "  FitQuest 服务器初始化"
echo "=========================================="

# 1. 更新系统
echo "[1/7] 更新系统包..."
apt update && apt upgrade -y

# 2. 安装基础工具
echo "[2/7] 安装基础工具..."
apt install -y curl wget git vim htop net-tools rsync gzip ufw

# 3. 安装 Docker
echo "[3/7] 安装 Docker..."
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com | sh
    systemctl enable docker
    systemctl start docker
    echo "Docker 安装完成: $(docker --version)"
else
    echo "Docker 已安装: $(docker --version)"
fi

# 4. 安装 Docker Compose
echo "[4/7] 安装 Docker Compose..."
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    apt install -y docker-compose-plugin
fi

# 验证 Docker Compose
docker compose version || docker-compose version

# 5. 配置防火墙
echo "[5/7] 配置防火墙..."
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS
ufw --force enable
ufw status

# 6. 创建 FitQuest 目录结构
echo "[6/7] 创建 FitQuest 目录..."
mkdir -p /opt/fitquest/{backups,logs,nginx}
mkdir -p /opt/fitquest/admin-frontend/dist
mkdir -p /opt/fitquest/admin-backend
mkdir -p /opt/fitquest/miniapp-backend
mkdir -p /opt/fitquest/scripts
chmod 755 /opt/fitquest

echo "[7/7] 初始化完成！"
echo ""
echo "=========================================="
echo "  下一步："
echo "  1. 上传代码到 /opt/fitquest/"
echo "  2. 配置 .env.production"
echo "  3. 运行 docker compose up -d"
echo "=========================================="
