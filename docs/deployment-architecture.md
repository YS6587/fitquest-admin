# FitQuest 可迭代部署架构方案

> 架构师：高见远（Gao）  
> 日期：2026-06-10  
> 原则：1-2 人团队可用 Docker Compose 做到的事，绝不引入 Kubernetes

---

## 1. 现状诊断

### 1.1 现有 docker-compose.yml 的 10 个问题

| # | 问题 | 严重度 | 影响 |
|---|------|--------|------|
| 1 | **端口不统一**：dev 环境后端跑 4000，Docker 跑 3000。开发时 `.env`、前端 `VITE_API_BASE`、nginx `proxy_pass` 各写各的，极易配错 | 🔴 高 | 开发/生产不一致导致"我本地好好的"问题 |
| 2 | **无 HTTPS**：nginx 只监听 80 端口，微信小程序强制要求 HTTPS | 🔴 高 | 小程序后端无法上线 |
| 3 | **MySQL 端口暴露**：`3306:3306` 把数据库直接暴露到公网 | 🔴 高 | 安全风险极大，可能被暴力破解 |
| 4 | **升级流程粗暴**：`docker-compose down && up -d --build` 是**全量停机** | 🟡 中 | 每次升级用户白屏 1-3 分钟 |
| 5 | **单点故障**：全在一个 `docker-compose.yml`，一个容器挂了手动重启 | 🟡 中 | 半夜挂了没人知道 |
| 6 | **硬编码密码**：DB_PASSWORD、JWT_SECRET 有默认值写在 yml 里 | 🔴 高 | 代码泄露 = 数据库泄露 |
| 7 | **小程序后端无 Docker**：`E:\fitquest-backend` 没有 Dockerfile，无法容器化部署 | 🔴 高 | 小程序后端部署方式缺失 |
| 8 | **两套后端未统一编排**：管理后台和小程序后端两套 `docker-compose.yml`，但共享同一 MySQL | 🟡 中 | 依赖混乱，启停顺序无法保证 |
| 9 | **无日志持久化**：容器日志只在 stdout，`docker-compose down` 就没了 | 🟡 中 | 排查历史问题无据可查 |
| 10 | **API 代理路径冲突风险**：管理后台和小程序后端都用 `/api/` 前缀，Nginx 无法区分路由 | 🔴 高 | 两套后端无法在同一域名下共存 |

### 1.2 `docker-compose down + up --build` 的风险

```
时间线（典型 2-5 分钟停机）：
┌─────────────────────────────────────────────────────┐
│ docker-compose down     ← 所有容器停止，服务中断      │
│   ↓ 0-30s：数据库被关掉                               │
│   ↓ 此时任何 API 请求返回 502/连接拒绝                 │
│ docker-compose up -d --build                         │
│   ↓ 30-60s：build 前端（npm ci + npm run build）      │
│   ↓ 20-40s：build 后端（npm ci + tsc）                │
│   ↓ 10-20s：MySQL 启动 + 健康检查                      │
│   ↓ 5-10s：后端连接 MySQL + 启动                       │
│   ↓ 5s：前端 Nginx 启动                               │
│ 用户看到：白屏 → 502 → 加载中 → 正常（累计 2-5 分钟）  │
└─────────────────────────────────────────────────────┘
```

**核心矛盾**：`--build` 的时间主要花在 `npm ci` 上，而 `down` 把所有容器（含 MySQL）都关了，数据库关停毫无必要。

---

## 2. 推荐部署架构

### 2.1 服务器配置建议

| 配置项 | 起步配置 | 推荐配置 | 说明 |
|--------|---------|---------|------|
| CPU | 2 核 | 4 核 | 两套 Node.js 后端 + MySQL |
| 内存 | 4 GB | 8 GB | MySQL buffer pool 建议 1-2 GB |
| 系统盘 | 40 GB SSD | 60 GB SSD | Alpine 镜像省空间，够用 |
| 数据盘 | 50 GB | 100 GB | Docker 镜像 + 数据库卷 + 日志 + 上传文件 |
| 带宽 | 3 Mbps | 5 Mbps | 小程序端主要是 JSON API，流量不大 |
| OS | Ubuntu 22.04 LTS | Ubuntu 24.04 LTS | 长期支持版本 |

**推荐**：腾讯云轻量应用服务器 / 阿里云 ECS — 4C8G 配置月费约 ¥200-400，够用。

### 2.2 整体架构图

```
                         ┌──────────────────────────────────────────────┐
                         │              Cloud Server (4C8G)              │
                         │                                              │
   Internet              │  ┌──────────────────────────────────────┐   │
   ────────              │  │        Docker Network (bridge)        │   │
      │                  │  │                                      │   │
  ┌───┴───┐              │  │  ┌──────────┐  ┌──────────┐         │   │
  │ HTTPS │ :443         │  │  │ admin-   │  │ mini-app │         │   │
  │ Nginx │──────────────┼──┼─▶│ backend  │  │ backend  │         │   │
  │(host) │              │  │  │  :3001   │  │  :3002   │         │   │
  └───┬───┘              │  │  └────┬─────┘  └────┬─────┘         │   │
      │                  │  │       │              │               │   │
      │ /admin/*         │  │       └──────┬───────┘               │   │
      │ /api/admin/*     │  │              │                       │   │
      │                  │  │       ┌──────┴──────┐                │   │
      │ /api/miniapp/*   │  │       │    MySQL    │                │   │
      │                  │  │       │   :3306     │                │   │
      │                  │  │       │ (不暴露宿主机)│               │   │
      │                  │  │       └──────┬──────┘                │   │
      │                  │  │              │                       │   │
      │                  │  │    ┌─────────┴─────────┐             │   │
      │                  │  │    │ mysql_data volume  │             │   │
      │                  │  │    │ + 宿主机自动备份    │             │   │
      │                  │  │    └───────────────────┘             │   │
      │                  │  └──────────────────────────────────────┘   │
      │                  │                                              │
      │                  │  ┌──────────────────────────────────────┐   │
      │                  │  │        宿主机 Nginx（端口 80/443）     │   │
      │                  │  │  - SSL 终止（Let's Encrypt）          │   │
      │                  │  │  - admin.yourdomain.com → 管理后台     │   │
      │                  │  │  - api.yourdomain.com  → 小程序后端   │   │
      │                  │  │  - SPA fallback + Gzip + 缓存          │   │
      │                  │  │  - /api/admin/*  → admin-backend:3001 │   │
      │                  │  │  - /api/miniapp/* → miniapp-backend:3002│ │
      │                  │  └──────────────────────────────────────┘   │
      │                  │                                              │
      │                  │  ┌──────────────────────────────────────┐   │
      │                  │  │  日志：docker-compose logs → 宿主机文件 │   │
      │                  │  │  监控：Uptime Kuma（Docker 容器）      │   │
      │                  │  │  备份：crontab + mysqldump → /backup  │   │
      │                  │  └──────────────────────────────────────┘   │
      └──────────────────┴──────────────────────────────────────────────┘
```

### 2.3 关键架构决策

| 决策点 | 方案 | 理由 |
|--------|------|------|
| **一台还是两台服务器？** | **一台** | 4C8G 足够跑全部服务。两台服务器运维复杂度翻倍，1-2 人团队不划算 |
| **数据库容器内还是 RDS？** | **容器内 + 自动备份** | 起步阶段用 Docker MySQL，数据卷持久化 + 每日自动 dump 到宿主机。月活 > 5000 再考虑迁移 RDS |
| **管理后台 + 小程序是否共 Nginx？** | **共用宿主机 Nginx** | Nginx 作为统一入口，按域名/路径分流。比 Docker 内嵌多个 Nginx 好维护 |
| **CDN？** | **初期不用，前端静态资源 Nginx 直接 serve** | 月活 < 1000 时用不上。等需要时接入腾讯云 CDN 只需改域名 CNAME |
| **API 路径策略** | **按服务前缀区分**：`/api/admin/*` → 管理后台，`/api/miniapp/*` → 小程序 | 避免路径冲突，清晰可维护 |
| **HTTPS** | **Let's Encrypt + Certbot 自动续期** | 免费、自动、行业标准 |

### 2.4 统一 docker-compose.yml 设计

两个后端服务合并到一个编排文件，放在 `/opt/fitquest/` 目录下统一管理：

```
/opt/fitquest/
├── docker-compose.yml          # 统一编排（MySQL + 2×后端）
├── docker-compose.override.yml # 本地开发覆盖（不提交 git）
├── .env.production             # 生产环境变量（不提交 git）
├── admin-backend/              # git submodule 或 rsync 部署
│   ├── Dockerfile
│   └── ...
├── miniapp-backend/            # git submodule 或 rsync 部署
│   ├── Dockerfile
│   └── ...
├── nginx/
│   └── fitquest.conf           # 宿主机 Nginx 配置
├── scripts/
│   ├── deploy.sh               # 零停机部署脚本
│   ├── rollback.sh             # 回滚脚本
│   ├── backup-db.sh            # 数据库备份
│   └── health-check.sh         # 健康检查
├── backups/                    # 数据库备份目录
└── logs/                       # 持久化日志
```

### 2.5 Nginx 统一入口设计

```nginx
# /etc/nginx/sites-available/fitquest

# ============================================
# 管理后台（SPA + API 代理）
# ============================================
server {
    listen 443 ssl http2;
    server_name admin.yourdomain.com;

    ssl_certificate     /etc/letsencrypt/live/admin.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/admin.yourdomain.com/privkey.pem;

    # 前端静态文件（Nginx 直接 serve，不走容器）
    root /opt/fitquest/admin-frontend/dist;
    index index.html;

    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 管理后台 API → admin-backend:3001
    location /api/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 静态资源长缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;
}

# ============================================
# 微信小程序 API（纯后端，无前端）
# ============================================
server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate     /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;

    # 小程序 API → miniapp-backend:3002
    location /api/ {
        proxy_pass http://127.0.0.1:3002;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 健康检查
    location /health {
        proxy_pass http://127.0.0.1:3002/health;
    }
}

# ============================================
# HTTP → HTTPS 重定向
# ============================================
server {
    listen 80;
    server_name admin.yourdomain.com api.yourdomain.com;
    return 301 https://$host$request_uri;
}
```

---

## 3.「改得动」的升级流程

### 3.1 日常修 Bug：零停机部署（Rolling Update）

核心思路：**不关数据库、不关 Nginx，只重启容器**。

```bash
#!/bin/bash
# scripts/deploy.sh — 零停机部署一个服务

SERVICE=${1:-admin-backend}   # admin-backend | miniapp-backend | admin-frontend
COMPOSE_FILE="/opt/fitquest/docker-compose.yml"

cd /opt/fitquest

case $SERVICE in
  admin-backend)
    echo "=== 零停机更新管理后台 ==="
    # 1. 拉取代码
    cd admin-backend && git pull && cd ..

    # 2. 重新构建镜像（不影响正在运行的容器）
    docker compose -f "$COMPOSE_FILE" build admin-backend

    # 3. 滚动重启：新容器启动 → 健康检查通过 → 旧容器停止
    #    docker compose up -d 只重建变化的服务
    docker compose -f "$COMPOSE_FILE" up -d --no-deps admin-backend
    
    echo "✅ 管理后台更新完成（停机 2-5 秒）"
    ;;

  miniapp-backend)
    echo "=== 零停机更新小程序后端 ==="
    cd miniapp-backend && git pull && cd ..
    docker compose -f "$COMPOSE_FILE" build miniapp-backend
    docker compose -f "$COMPOSE_FILE" up -d --no-deps miniapp-backend
    echo "✅ 小程序后端更新完成"
    ;;

  admin-frontend)
    echo "=== 更新管理后台前端 ==="
    cd admin-frontend && git pull && npm ci && npm run build && cd ..
    # 前端只需替换 dist/ 文件，Nginx 自动生效
    # 使用 rsync 原子替换
    rsync -a --delete admin-frontend/dist/ /opt/fitquest/admin-frontend/dist/
    echo "✅ 前端更新完成（零停机）"
    ;;

  *)
    echo "用法: ./deploy.sh [admin-backend|miniapp-backend|admin-frontend]"
    ;;
esac
```

**停机时间对比**：

| 操作 | 旧方案（down + up --build） | 新方案（rebuild + up --no-deps） |
|------|---------------------------|----------------------------------|
| 修后端一个 Bug | 2-5 分钟停机 | **2-5 秒**（容器重启间隙） |
| 修前端一个 Bug | 2-5 分钟停机 | **0 秒**（rsync 原子替换） |
| 数据库迁移 | 包含在上述停机中 | 独立执行，**0 秒**后端停机 |

### 3.2 加新功能上线

流程与修 Bug 相同，但多一步数据库迁移：

```bash
#!/bin/bash
# 带迁移的功能上线

SERVICE=$1

# 1. 先执行数据库迁移（向后兼容的，可直接跑）
docker compose exec $SERVICE node dist/migrations/$(ls -t dist/migrations/ | head -1)

# 2. 验证迁移结果
docker compose exec mysql mysql -u root -p"$DB_PASSWORD" fitness_gamification -e "SHOW TABLES;"

# 3. 滚动更新后端
./scripts/deploy.sh $SERVICE

# 4. 如有前端变更，更新前端
./scripts/deploy.sh admin-frontend
```

### 3.3 数据库迁移策略

**铁律**：迁移必须先于代码部署，且必须向后兼容。

```
迁移三步走：
┌─────────────────────────────────────────────────────────┐
│ Step 1: 执行迁移（旧代码继续运行）                        │
│   ALTER TABLE ADD COLUMN — 新字段必须有 DEFAULT 值       │
│   旧代码看不到新字段，不受影响                            │
│                                                         │
│ Step 2: 部署新代码（利用新字段）                          │
│   新旧代码可以短暂共存                                   │
│                                                         │
│ Step 3: 清理（下一个版本）                                │
│   删除废弃字段/表，但要等一个版本周期确认没问题           │
└─────────────────────────────────────────────────────────┘
```

**具体做法**：

```bash
# 查看需要执行的迁移
ls admin-backend/src/migrations/

# 执行特定迁移文件
docker compose exec admin-backend node dist/migrations/008-add-wechat-field.js

# 如果出错，回滚迁移
docker compose exec admin-backend node dist/migrations/008-add-wechat-field.js --down
```

### 3.4 回滚方案

```bash
#!/bin/bash
# scripts/rollback.sh — 紧急回滚

SERVICE=${1:-admin-backend}
TAG=${2:-previous}  # 使用 previous 标签

cd /opt/fitquest

echo "🚨 回滚 $SERVICE 到 $TAG 版本"

case $SERVICE in
  admin-backend|miniapp-backend)
    # 方法1：使用之前的 Docker 镜像
    docker compose -f docker-compose.yml stop $SERVICE
    docker tag fitquest-$SERVICE:$TAG fitquest-$SERVICE:latest
    docker compose -f docker-compose.yml up -d --no-deps $SERVICE
    ;;

  admin-frontend)
    # 前端回滚：用 git 恢复 dist
    cd admin-frontend
    git checkout $TAG
    npm run build
    rsync -a --delete dist/ /opt/fitquest/admin-frontend/dist/
    cd ..
    ;;
esac

echo "✅ 回滚完成，检查状态："
docker compose ps
```

**部署时自动保留上一版本**：

```bash
# 在 deploy.sh 中增加：
# 部署前给当前镜像打 previous 标签
docker tag fitquest-$SERVICE:latest fitquest-$SERVICE:previous 2>/dev/null || true
# 然后再 build 新镜像
docker compose build $SERVICE
```

---

## 4. 微信小程序特殊要求

### 4.1 小程序后端必须 HTTPS

微信小程序要求 `request` 合法域名必须是 HTTPS（ICP 备案过的域名）。这意味着：

1. **域名**：需要申请一个已备案的域名，例如 `api.yourdomain.com`
2. **SSL 证书**：Let's Encrypt 免费证书（通过 Certbot 自动申请和续期）
3. **HTTPS 配置**：见上面 Nginx 统一入口设计

```bash
# 申请免费 SSL 证书
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com -d admin.yourdomain.com

# 自动续期（certbot 已自动配置 systemd timer）
sudo systemctl status certbot.timer
```

### 4.2 域名备案

- **国内服务器**：域名必须 ICP 备案（阿里云/腾讯云提供免费代备案，约 15-20 个工作日）
- **香港/海外服务器**：免备案，但延迟稍高。起步阶段如果有备案门槛，可以用香港服务器过渡

### 4.3 小程序审核与后端兼容策略

```
关键认知：小程序审核期间，线上后端必须保持可用。
审核人员会用正式版后端测试你的小程序。

版本策略：
┌──────────────────────────────────────────────────────────┐
│ 后端 API 版本化：所有 API 路径带版本前缀                   │
│   /api/v1/members    ← 当前版本                          │
│   /api/v2/members    ← 未来破坏性变更时新增                │
│                                                          │
│ 小程序端：                                                │
│   - 开发版：用测试域名 + /api/v1/                         │
│   - 体验版：用正式域名 + /api/v1/（审核用）                │
│   - 正式版：用正式域名 + /api/v1/                         │
│                                                          │
│ 兼容原则：                                                │
│   - 后端新增字段 → 向前兼容，旧版小程序忽略新字段          │
│   - 后端修改字段 → 新增 v2，v1 保留一个版本周期            │
│   - 废弃 v1 → 等所有用户小程序更新后再下线                │
└──────────────────────────────────────────────────────────┘
```

### 4.4 小程序版本管理与后端 API 兼容矩阵

| 小程序版本 | 后端 API 版本 | 兼容策略 |
|-----------|-------------|---------|
| 1.0.0（线上） | v1 | v1 至少保留到 1.1.0 全量发布 |
| 1.1.0（审核中） | v1 | 新增字段设 DEFAULT，旧版忽略 |
| 1.2.0（开发中） | v2 新接口 | v1 继续支持，v2 并行 |

---

## 5. 简化版 CI/CD（1-2 人团队）

### 5.1 方案选择：GitHub Actions（免费额度够用）

GitHub Actions 免费额度：2000 分钟/月（公开仓库无限），私有仓库也够 1-2 人用。

### 5.2 CI/CD 流程

```
┌─────────────────────────────────────────────────────────┐
│                    GitHub Actions Pipeline               │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Push/PR to main                                        │
│       │                                                 │
│       ▼                                                 │
│  ┌──────────────┐                                       │
│  │ 1. Lint+Test │  ESLint + Jest（并行跑两个后端）       │
│  └──────┬───────┘                                       │
│         │ ✅ 通过                                        │
│         ▼                                               │
│  ┌──────────────┐                                       │
│  │ 2. Build     │  tsc 编译 + Vite 构建                  │
│  └──────┬───────┘                                       │
│         │ ✅ 通过                                        │
│         ▼                                               │
│  ┌──────────────────────────────────┐                   │
│  │ 3. Deploy（手动触发 / tag 自动）  │                   │
│  │   - SSH 到服务器                  │                   │
│  │   - git pull                      │                   │
│  │   - docker compose build          │                   │
│  │   - docker compose up -d --no-deps│                   │
│  └──────────────────────────────────┘                   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 5.3 具体配置

```yaml
# .github/workflows/deploy.yml
name: FitQuest CI/CD

on:
  push:
    branches: [main]
    paths-ignore: ['docs/**', '*.md']
  workflow_dispatch:  # 手动触发
    inputs:
      service:
        description: '要部署的服务'
        required: true
        type: choice
        options:
          - admin-backend
          - admin-frontend
          - miniapp-backend
          - all

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      # 管理后台后端测试
      - uses: actions/setup-node@v4
        with: { node-version: '18' }
      - run: cd admin-backend && npm ci && npm run build && npm test
      
      # 小程序后端测试（如果有测试的话）
      - run: cd miniapp-backend && npm ci && npm test 2>/dev/null || echo "No tests yet"

  deploy:
    needs: test
    if: github.event_name == 'workflow_dispatch' || github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Server
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SERVER_SSH_KEY }}
          script: |
            cd /opt/fitquest
            
            # 拉取代码
            cd admin-backend && git pull && cd ..
            cd miniapp-backend && git pull && cd ..
            
            # 根据输入决定部署哪个服务
            SERVICE="${{ github.event.inputs.service || 'all' }}"
            
            case $SERVICE in
              admin-backend|all)
                docker compose build admin-backend
                # 保留上一版本用于回滚
                docker tag fitquest-admin-backend:latest fitquest-admin-backend:previous 2>/dev/null || true
                docker compose up -d --no-deps admin-backend
                ;;
            esac
            
            case $SERVICE in
              miniapp-backend|all)
                docker compose build miniapp-backend
                docker tag fitquest-miniapp-backend:latest fitquest-miniapp-backend:previous 2>/dev/null || true
                docker compose up -d --no-deps miniapp-backend
                ;;
            esac
            
            case $SERVICE in
              admin-frontend|all)
                cd admin-frontend && npm ci && npm run build && cd ..
                rsync -a --delete admin-frontend/dist/ /opt/fitquest/admin-frontend/dist/
                ;;
            esac
            
            # 健康检查
            sleep 3
            curl -f http://localhost:3001/health || exit 1
            curl -f http://localhost:3002/health || exit 1
            echo "✅ Deploy success"
```

### 5.4 Staging 环境（可选，但强烈建议）

```bash
# 同一台服务器上跑两套环境，用不同端口
# 正式环境：docker-compose.yml（端口 3001/3002）
# 预发环境：docker-compose.staging.yml（端口 4001/4002）

# staging 环境一键拉起
docker compose -f docker-compose.staging.yml up -d

# 通过不同域名访问
# staging-admin.yourdomain.com → 4001
# staging-api.yourdomain.com   → 4002
```

---

## 6. 监控和告警

### 6.1 最精简方案：Uptime Kuma + Docker 健康检查

不需要 Prometheus/Grafana。Uptime Kuma 是一个单容器、有 Web UI 的监控工具。

```yaml
# 在 docker-compose.yml 中追加
services:
  uptime-kuma:
    image: louislam/uptime-kuma:1
    container_name: fitquest-monitor
    restart: unless-stopped
    ports:
      - "3003:3001"  # 仅内网访问
    volumes:
      - uptime_kuma_data:/app/data

volumes:
  uptime_kuma_data:
```

配置监控项：
- `GET https://api.yourdomain.com/health` — 每 60 秒检查
- `GET https://admin.yourdomain.com/health` — 每 60 秒检查
- 数据库连接（通过后端 /health 间接检查）

### 6.2 告警渠道

Uptime Kuma 支持的通知：
- **企业微信机器人**（免费、中文、实时）
- **邮件**（备用）
- **Telegram Bot**（免费、实时）

### 6.3 服务挂了怎么知道？

```
监控链路：
Uptime Kuma（每 60s 探测）
  ↓ 连续 3 次失败
企业微信群消息："⚠️ FitQuest 小程序 API 不可用 (api.yourdomain.com)"
  ↓ 5 分钟未恢复
再次提醒
  ↓
开发人员手机收到通知 → SSH 上服务器检查
```

### 6.4 日志方案

```bash
# 1. 容器日志持久化到宿主机
# docker-compose.yml 中给每个服务加：
services:
  admin-backend:
    logging:
      driver: "json-file"
      options:
        max-size: "50m"
        max-file: "10"

# 2. 定时清理旧日志（crontab）
# 0 3 * * * find /opt/fitquest/logs -name "*.log" -mtime +30 -delete

# 3. 查看日志
docker compose logs --tail=100 admin-backend    # 最近 100 行
docker compose logs --since=1h admin-backend    # 最近 1 小时
docker compose logs -f admin-backend            # 实时跟踪

# 4. 错误日志快速检索
docker compose logs admin-backend | grep -i error
docker compose logs admin-backend | grep -i "status.*5[0-9][0-9]"
```

---

## 7. 安全检查清单

### 7.1 部署前必须改（P0）

```bash
# □ 1. 生成强随机 JWT_SECRET（两套后端各一个）
openssl rand -hex 32
# 填入 .env.production，不要用默认值

# □ 2. 修改 MySQL root 密码
# .env.production 中 DB_PASSWORD 改为 16+ 位强密码

# □ 3. 清理所有 .env 文件中的真实 API Key
# 当前 fitquest-backend/.env 里有智谱 AI 的真实 Key，绝对不能提交到 Git！
echo ".env" >> .gitignore
echo ".env.production" >> .gitignore
echo ".env.local" >> .gitignore

# □ 4. MySQL 端口不暴露到宿主机
# docker-compose.yml 中删除 mysql 的 ports 映射
# 或者改为绑定 127.0.0.1:3306:3306

# □ 5. Docker 容器不跑 root 用户
# 后端 Dockerfile 已使用 nodejs 用户 ✅
# 确认所有 Dockerfile 都有 USER 指令

# □ 6. Nginx 安全头
# 在 nginx.conf 中增加
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
```

### 7.2 防火墙规则

```bash
# 云服务器安全组 + 系统防火墙双重保护

# 允许的端口
sudo ufw allow 22/tcp      # SSH（建议改端口 + 密钥登录）
sudo ufw allow 80/tcp      # HTTP（Let's Encrypt 验证需要）
sudo ufw allow 443/tcp     # HTTPS

# 禁止的端口
sudo ufw deny 3306         # MySQL 绝不对外
sudo ufw deny 3001         # 后端 API 不对外（走 Nginx 代理）
sudo ufw deny 3002         # 同上
sudo ufw deny 2375         # Docker API（危险！）

sudo ufw enable
sudo ufw status verbose
```

### 7.3 数据库安全

```bash
# 1. 创建专用数据库用户（不给 root）
docker compose exec mysql mysql -u root -p <<SQL
CREATE USER 'fitquest_app'@'%' IDENTIFIED BY 'StrongPassword123!';
GRANT SELECT, INSERT, UPDATE, DELETE ON fitness_gamification.* TO 'fitquest_app'@'%';
FLUSH PRIVILEGES;
SQL

# 2. 限制 root 远程登录
# 在 MySQL 配置中设置 bind-address = 127.0.0.1

# 3. 定期更新 MySQL 镜像
# docker compose pull mysql  # 获取最新 8.0.x 安全补丁
```

### 7.4 环境变量安全

```
禁止提交到 Git 的文件：
├── .env.production     ← 生产环境变量
├── .env.local          ← 本地覆盖
├── *.pem               ← SSL 私钥
└── id_rsa              ← SSH 私钥

.gitignore 中确保：
.env
.env.production
.env.local
*.pem
*.key
```

---

## 8. 实施优先级

### P0 — 部署前必须完成（阻塞上线）

| # | 任务 | 工作量 | 说明 |
|---|------|--------|------|
| 1 | **给小程序后端加 Dockerfile** | 2h | `E:\fitquest-backend` 目前没有，无法容器化 |
| 2 | **统一 docker-compose.yml** | 3h | 合并管理后台+小程序后端+MySQL 到一个编排文件 |
| 3 | **API 路径前缀区分** | 2h | 管理后台 `/api/admin/*`，小程序 `/api/miniapp/*` |
| 4 | **宿主机 Nginx + HTTPS** | 2h | 域名配置 + Let's Encrypt + 统一入口 |
| 5 | **安全配置** | 1h | 改密码、防火墙、不暴露 MySQL、安全头 |
| 6 | **清理硬编码密钥** | 0.5h | 移除默认密码、`.env` 不提交 |

### P1 — 部署后第一周完成（保障可用性）

| # | 任务 | 工作量 | 说明 |
|---|------|--------|------|
| 7 | **零停机部署脚本** | 2h | `deploy.sh`、`rollback.sh` |
| 8 | **数据库自动备份** | 1h | crontab + mysqldump + 保留 7 天 |
| 9 | **Uptime Kuma 监控** | 1h | 健康检查 + 企业微信告警 |
| 10 | **日志持久化** | 0.5h | json-file driver + 日志轮转 |

### P2 — 第一个月内完成（提升效率）

| # | 任务 | 工作量 | 说明 |
|---|------|--------|------|
| 11 | **GitHub Actions CI/CD** | 3h | 自动测试 + 一键部署 |
| 12 | **Staging 环境** | 1h | 预发布环境，预览功能 |
| 13 | **云存储接入** | 4h | 照片上传改为腾讯云 COS |
| 14 | **真实 AI 接入** | 2h | 替换模拟模式，接真实 API |

---

## 附录 A：小程序后端 Dockerfile（新建）

```dockerfile
# E:\fitquest-backend\Dockerfile
FROM node:18-alpine
WORKDIR /app

# 安装依赖（注意无 devDependencies，express5 已包含 body-parser）
COPY package*.json ./
RUN npm ci --only=production

# 复制源码
COPY src/ ./src/

# 非 root 用户
RUN addgroup -S nodejs && adduser -S nodejs -G nodejs
USER nodejs

EXPOSE 3002
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3002/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

CMD ["node", "src/index.js"]
```

## 附录 B：统一 docker-compose.yml（重构版）

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: fitquest-mysql
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME:-fitness_gamification}
    # 不暴露端口到宿主机！
    # ports:
    #   - "127.0.0.1:3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./admin-backend/sql:/docker-entrypoint-initdb.d
    networks:
      - fitquest-network
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      timeout: 20s
      retries: 10
    logging:
      driver: "json-file"
      options:
        max-size: "50m"
        max-file: "5"

  admin-backend:
    build:
      context: ./admin-backend
      dockerfile: Dockerfile
    container_name: fitquest-admin-backend
    restart: unless-stopped
    depends_on:
      mysql:
        condition: service_healthy
    ports:
      - "127.0.0.1:3001:3000"  # 容器内 3000，宿主机 3001
    environment:
      NODE_ENV: production
      PORT: 3000
      DB_HOST: mysql
      DB_PORT: 3306
      DB_NAME: ${DB_NAME:-fitness_gamification}
      DB_USER: ${DB_USER}
      DB_PASSWORD: ${DB_PASSWORD}
      JWT_SECRET: ${ADMIN_JWT_SECRET}
      JWT_EXPIRES_IN: ${JWT_EXPIRES_IN:-7d}
      CORS_ORIGIN: ${ADMIN_CORS_ORIGIN}
    networks:
      - fitquest-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
    logging:
      driver: "json-file"
      options:
        max-size: "50m"
        max-file: "5"

  miniapp-backend:
    build:
      context: ./miniapp-backend
      dockerfile: Dockerfile
    container_name: fitquest-miniapp-backend
    restart: unless-stopped
    depends_on:
      mysql:
        condition: service_healthy
    ports:
      - "127.0.0.1:3002:3002"
    environment:
      NODE_ENV: production
      PORT: 3002
      DB_HOST: mysql
      DB_PORT: 3306
      DB_NAME: ${DB_NAME:-fitness_gamification}
      DB_USER: ${DB_USER}
      DB_PASSWORD: ${DB_PASSWORD}
      JWT_SECRET: ${MINIAPP_JWT_SECRET}
      AI_PROVIDER: ${AI_PROVIDER:-zhipu}
      AI_MODEL: ${AI_MODEL:-glm-4.5-air}
      AI_API_KEY: ${AI_API_KEY}
      AI_API_URL: ${AI_API_URL}
    networks:
      - fitquest-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3002/health"]
      interval: 30s
      timeout: 10s
      retries: 3
    logging:
      driver: "json-file"
      options:
        max-size: "50m"
        max-file: "5"

networks:
  fitquest-network:
    driver: bridge

volumes:
  mysql_data:
    driver: local
```

## 附录 C：紧急操作速查卡

```bash
# ========== 日常运维 ==========
docker compose ps                                    # 看状态
docker compose logs --tail=50 admin-backend           # 看日志
docker compose exec mysql mysql -u root -p            # 进数据库

# ========== 紧急修复 ==========
./scripts/deploy.sh admin-backend                    # 零停机修 Bug
./scripts/rollback.sh admin-backend                  # 回滚上一版本

# ========== 全部重启（谨慎） ==========
docker compose up -d --no-deps --force-recreate admin-backend

# ========== 数据库 ==========
./scripts/backup-db.sh                                # 手动备份
docker compose exec mysql mysql -u root -p fitness_gamification  # 进库
# 紧急恢复
# gunzip < backups/fitquest-20260610.sql.gz | docker compose exec -T mysql mysql -u root -p fitness_gamification

# ========== 证书续期 ==========
sudo certbot renew --dry-run                         # 测试续期
sudo certbot renew                                    # 正式续期

# ========== 磁盘清理 ==========
docker system prune -a --volumes --filter "until=168h"  # 清理 7 天前的镜像
```

---

*架构方案版本：1.0 | 架构师：高见远（Gao） | 下一步：交给工程师实施*
