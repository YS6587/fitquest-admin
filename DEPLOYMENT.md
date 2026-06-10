# FitQuest Admin - 部署指南

## 目录
- [项目简介](#项目简介)
- [环境要求](#环境要求)
- [方式一：Docker 部署（推荐）](#方式一docker-部署推荐)
- [方式二：PM2 手动部署](#方式二pm2-手动部署)
- [环境变量说明](#环境变量说明)
- [初始化数据库](#初始化数据库)
- [常见问题排查](#常见问题排查)

---

## 项目简介

FitQuest Admin 是健身场馆管理后台，包含：
- **后端**：Node.js + Express + Sequelize + MySQL（端口 3000）
- **前端**：Vue 3 + Element Plus + Vite（构建后静态文件，Nginx 托管）
- **功能**：会员管理、课程管理、员工管理、签到管理、财务管理、报表看板

---

## 环境要求

### 部署环境
| 组件 | 版本要求 | 说明 |
|--------|---------|------|
| OS | Linux (Ubuntu 20.04+) | 推荐 Linux 服务器 |
| Node.js | 18.x LTS | 后端运行环境 |
| MySQL | 8.0+ | 数据库 |
| Nginx | 1.18+ | 反向代理/静态文件服务（可选） |
| Docker | 20.10+ | 方式一需要 |
| Docker Compose | 1.29+ | 方式一需要 |

### 端口占用
| 服务 | 端口 | 说明 |
|--------|------|------|
| 后端 API | 3000 | `/api/v1` 前缀 |
| 前端（Docker） | 80 | Nginx 静态 + 反向代理 |
| 前端（手动） | 5173 | Vite dev server 或 Nginx |
| MySQL | 3306 | 数据库 |

---

## 方式一：Docker 部署（推荐）

### 1. 克隆/上传代码
```bash
# 假设代码在 /opt/fitquest-admin
cd /opt/fitquest-admin
```

### 2. 配置环境变量
```bash
# 复制环境变量模板
cp .env.example .env.production

# 编辑 .env.production，修改以下内容：
# - DB_PASSWORD（数据库密码）
# - JWT_SECRET（改为随机长字符串）
# - CORS_ORIGIN（前端访问地址，如 https://admin.yourdomain.com）
vim .env.production
```

### 3. 启动服务
```bash
# 构建并启动所有服务（后端、前端、MySQL）
docker-compose up -d

# 查看运行状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

### 4. 初始化数据库
```bash
# 进入后端容器执行 SQL 脚本
docker-compose exec backend node sql/001-create-auth-tables.js
# ... 执行其他 SQL 脚本（见"初始化数据库"章节）
```

### 5. 访问应用
浏览器打开 `http://服务器IP` 或 `http://yourdomain.com`

---

## 方式二：PM2 手动部署

### 1. 安装 Node.js 和 PM2
```bash
# 安装 Node.js 18（已安装则跳过）
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 PM2
sudo npm install -g pm2
```

### 2. 部署后端
```bash
# 进入后端目录
cd /opt/fitquest-admin/backend

# 安装依赖
npm ci --production

# 构建 TypeScript
npm run build

# 配置环境变量
cp .env.example .env.production
vim .env.production  # 修改配置

# 用 PM2 启动
pm2 start ecosystem.config.js --env production

# 查看日志
pm2 logs fitquest-backend
```

### 3. 部署前端
```bash
# 进入前端目录
cd /opt/fitquest-admin/frontend

# 安装依赖并构建
npm ci
npm run build

# 用 Nginx 托管 dist/ 目录（配置见下文）
```

### 4. 配置 Nginx 反向代理
```nginx
# /etc/nginx/sites-available/fitquest-admin
server {
    listen 80;
    server_name admin.yourdomain.com;

    # 前端静态文件
    location / {
        root /opt/fitquest-admin/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # 后端 API 反向代理
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
# 启用配置
sudo ln -s /etc/nginx/sites-available/fitquest-admin /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## 环境变量说明

### 后端环境变量（`.env.production`）

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `PORT` | 3000 | 后端监听端口 |
| `NODE_ENV` | production | Node 环境 |
| `DB_HOST` | localhost | MySQL 主机地址 |
| `DB_PORT` | 3306 | MySQL 端口 |
| `DB_NAME` | fitness_gamification | 数据库名 |
| `DB_USER` | root | 数据库用户 |
| `DB_PASSWORD` | fitquest2026 | 数据库密码（**务必修改**） |
| `JWT_SECRET` | fitquest-super-secret-jwt-key-2026 | JWT 密钥（**务必改为随机字符串**） |
| `JWT_EXPIRES_IN` | 7d | JWT 有效期 |
| `CORS_ORIGIN` | http://localhost:5173 | 前端源地址（生产环境改为实际域名） |
| `RATE_LIMIT_WINDOW_MS` | 900000 | 限流时间窗口（毫秒） |

### 生成随机 JWT_SECRET
```bash
# 生成 64 位随机字符串
openssl rand -hex 32
# 或
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 初始化数据库

### 方式一：执行 SQL 脚本（推荐）
```bash
cd /opt/fitquest-admin/backend
node sql/001-create-auth-tables.js
node sql/002-create-member-tables.js
# ... 依次执行 sql/ 目录下所有脚本
```

### 方式二：手动导入 SQL
```bash
# 登录 MySQL
mysql -u root -p fitness_gamification < backend/sql/001-create-auth-tables.sql
# ... 依次导入所有 SQL 文件
```

### 创建初始管理员账号
部署完成后，访问后端 API 注册第一个管理员：
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123","role":"owner"}'
```
> **注意**：实际部署请立即修改默认密码！

---

## 常见问题排查

### 1. 后端启动失败：`ECONNREFUSED` (MySQL)
**原因**：MySQL 未启动或连接配置错误。

**解决**：
```bash
# 检查 MySQL 是否运行
sudo systemctl status mysql

# Docker 方式：检查 mysql 容器日志
docker-compose logs mysql

# 确认 .env.production 中 DB_HOST/DB_PORT/DB_PASSWORD 正确
```

### 2. 前端无法访问后端：CORS 错误
**原因**：`CORS_ORIGIN` 配置不正确。

**解决**：
```bash
# 检查后端 .env.production 中 CORS_ORIGIN 是否包含前端域名
# 例如前端是 https://admin.example.com，则 CORS_ORIGIN=https://admin.example.com
```

### 3. Docker 容器不断重启
**原因**：后端依赖 MySQL 但 MySQL 未就绪。

**解决**：
```bash
# 查看后端日志
docker-compose logs backend

# 等待 MySQL 健康后再启动后端
docker-compose up -d backend
```

### 4. 登录后跳转失败：JWT 解析错误
**原因**：`JWT_SECRET` 不一致（跨服务/重启后变化）。

**解决**：确保 `.env.production` 中 `JWT_SECRET` 固定不变，不要使用随机生成的值。

### 5. 前端打包后页面空白
**原因**：Vue Router history 模式需要 Nginx `try_files` 配置。

**解决**：检查 Nginx 配置中是否有 `try_files $uri $uri/ /index.html;`

---

## 升级部署

### Docker 方式
```bash
# 拉取最新代码
git pull

# 重新构建并重启
docker-compose down
docker-compose up -d --build
```

### PM2 方式
```bash
# 拉取最新代码
git pull

# 重新构建后端
cd backend && npm run build && pm2 restart ecosystem.config.js --env production

# 重新构建前端
cd ../frontend && npm run build
```

---

## 备份建议

1. **数据库备份**：每日自动备份 MySQL 数据库
   ```bash
   # 添加到 crontab
   0 2 * * * mysqldump -u root -pPASSWORD fitness_gamification > /backup/fitquest-$(date +\%Y\%m\%d).sql
   ```

2. **上传文件备份**：如有文件上传功能，定期备份 `uploads/` 目录。

3. **配置文件备份**：备份 `.env.production` 和 Nginx 配置文件。

---

## 联系支持

如遇部署问题，请检查：
1. 后端日志：`docker-compose logs backend` 或 `pm2 logs`
2. 前端控制台：浏览器 F12 → Console 标签
3. Nginx 错误日志：`/var/log/nginx/error.log`

---

*部署文档版本：1.0 | 更新日期：2026-05-26*
