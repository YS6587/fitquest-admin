# FitQuest GitHub Actions 自动化部署配置指南

> 配置完成后，你只需要执行 `git push`，代码就会自动部署到服务器！

---

## 📋 配置步骤总览

```
步骤1: 服务器创建好后，运行初始化脚本
步骤2: 获取服务器SSH私钥
步骤3: 在GitHub仓库添加3个Secrets
步骤4: 推送代码测试自动部署
```

**全程预计耗时：10-15分钟**

---

## 步骤1：服务器初始化（5分钟）

### 1.1 等待服务器创建完成

购买服务器后，腾讯云会发送短信/邮件通知你：
- 服务器公网IP
- 初始登录密码

### 1.2 SSH登录服务器

在你的电脑上打开 PowerShell 或 Git Bash：

```bash
# 连接服务器（把IP替换成你的服务器IP）
ssh root@你的服务器IP

# 首次连接会提示确认，输入 yes
# 然后输入密码（输入时不显示，正常现象）
```

### 1.3 下载并运行初始化脚本

```bash
# 下载脚本
curl -fsSL https://raw.githubusercontent.com/YS6587/fitquest-admin/main/scripts/setup-new-server.sh -o setup-new-server.sh

# 赋予执行权限
chmod +x setup-new-server.sh

# 运行脚本（需要5-8分钟）
./setup-new-server.sh
```

脚本会自动完成：
- ✅ 系统更新
- ✅ 安装 Docker + Docker Compose
- ✅ 配置防火墙
- ✅ 安装 Nginx
- ✅ 生成 SSH 密钥
- ✅ 配置自动备份
- ✅ 克隆代码仓库

### 1.4 修改环境变量

```bash
# 编辑环境变量文件
vim /opt/fitquest/backend/.env.production
```

修改以下配置：

```
# 数据库密码（设置一个强密码）
DB_PASSWORD=你的强密码

# JWT密钥（随机字符串，至少32位）
ADMIN_JWT_SECRET=随机字符串1234567890abcdef
MINIAPP_JWT_SECRET=另一个随机字符串1234567890abcdef

# 服务器IP（修改成你的实际IP）
ADMIN_CORS_ORIGIN=http://你的服务器IP
```

保存退出：`Esc` → `:wq` → `Enter`

---

## 步骤2：获取SSH私钥（2分钟）

初始化脚本已经生成了SSH密钥，你需要获取私钥内容：

```bash
# 在服务器上执行
cat /root/.ssh/github_actions_key
```

**你会看到类似这样的内容**（多行）：

```
-----BEGIN RSA PRIVATE KEY-----
MIIEpAIBAAKCAQEA0Z3VS5JJcds3xfn/ygWyF8PbnGy0AHB7MhgwMbRvI0MBZhpJ
bGcD6B8sV3+uX2Jw0zQ5UJt5KL+WEs0lU8O7hL3b0vH8XqZxR2mN7vKwF4dE6sP
...
（还有很多行）
...
-----END RSA PRIVATE KEY-----
```

**全选复制**，这个内容等会要粘贴到GitHub。

---

## 步骤3：在GitHub添加Secrets（3分钟）

### 3.1 打开GitHub Secrets页面

浏览器访问：
```
https://github.com/YS6587/fitquest-admin/settings/secrets/actions
```

### 3.2 添加3个Secret

点击 **「New repository secret」** 按钮，逐个添加：

#### Secret 1：SERVER_HOST

| 字段 | 值 |
|------|-----|
| Name | `SERVER_HOST` |
| Secret | 你的服务器公网IP（如 `49.232.215.10`）|

#### Secret 2：SERVER_USER

| 字段 | 值 |
|------|-----|
| Name | `SERVER_USER` |
| Secret | `root` |

#### Secret 3：SERVER_SSH_KEY

| 字段 | 值 |
|------|-----|
| Name | `SERVER_SSH_KEY` |
| Secret | 步骤2复制的私钥内容（包含 BEGIN 和 END 那两行）|

⚠️ **注意**：私钥内容要完整粘贴，包括 `-----BEGIN RSA PRIVATE KEY-----` 和 `-----END RSA PRIVATE KEY-----`

### 3.3 确认添加完成

添加完成后，页面应该显示3个Secrets：

```
✓ SERVER_HOST
✓ SERVER_SSH_KEY
✓ SERVER_USER
```

---

## 步骤4：测试自动部署（2分钟）

### 4.1 推送代码触发部署

在你的电脑上：

```bash
# 确保在管理后台项目目录
cd C:\Users\Administrator\WorkBuddy\2026-05-11-task-18

# 添加一个小修改（比如改个注释）
git add .
git commit -m "测试自动化部署"
git push origin main
```

### 4.2 查看部署状态

浏览器打开：
```
https://github.com/YS6587/fitquest-admin/actions
```

你会看到正在运行的 workflow：

```
🚀 自动部署到生产服务器
├── 📦 Checkout 代码
├── 🔑 配置 SSH
├── 🚀 执行部署
├── ✅ 健康检查
└── 🔄 部署失败则回滚（如果失败）
```

**绿色勾** = 部署成功 ✅  
**红色叉** = 部署失败 ❌（点击可以查看日志）

### 4.3 验证部署结果

浏览器访问你的服务器IP：
```
http://你的服务器IP
```

如果能看到管理后台登录页面，说明部署成功！🎉

---

## 🎯 从此以后...

你只需要做这一件事：

```bash
git add .
git commit -m "修改了XXX"
git push
```

**GitHub Actions 会自动**：
1. 检测到代码推送
2. SSH到你的服务器
3. 拉取最新代码
4. 执行部署脚本
5. 检查健康状态
6. 如果失败，自动回滚

---

## 🔄 换服务器怎么办？

超级简单：

1. 在新服务器上运行初始化脚本（步骤1）
2. 获取新服务器的私钥（步骤2）
3. 在GitHub修改 Secrets（步骤3）
   - 只改 `SERVER_HOST` 为新IP
   - 只改 `SERVER_SSH_KEY` 为新私钥
4. 推送一次代码，自动部署到新服务器！

---

## 🆘 常见问题

### Q1: 部署失败了怎么办？

**查看日志**：
1. 打开 https://github.com/YS6587/fitquest-admin/actions
2. 点击失败的 workflow
3. 查看具体哪一步出错

**常见原因**：
- SSH连接失败 → 检查 Secrets 是否正确
- 部署脚本出错 → 检查服务器上的 deploy.sh 是否存在
- 健康检查失败 → 检查服务是否启动

### Q2: 如何手动回滚？

SSH到服务器执行：
```bash
cd /opt/fitquest
./scripts/rollback.sh admin-backend
./scripts/rollback.sh miniapp-backend
```

### Q3: 可以只部署某个服务吗？

修改 `.github/workflows/deploy.yml` 中的命令：
```bash
# 只部署管理后台后端
ssh ... "cd /opt/fitquest && git pull && ./scripts/deploy.sh admin-backend"

# 只部署前端
ssh ... "cd /opt/fitquest && git pull && ./scripts/deploy.sh admin-frontend"
```

### Q4: 部署时数据库会被重置吗？

**不会！** Docker Compose 使用了数据卷持久化：
```yaml
volumes:
  mysql_data_prod:
    driver: local
```

数据库数据存储在 Docker 卷中，部署代码不会影响数据。

---

## 📞 需要帮助？

如果配置过程中遇到问题：
1. 截图 GitHub Actions 的错误日志
2. 告诉我具体哪一步出错
3. 我来帮你排查
