# FitQuest 项目导航指南

**项目名称**: FitQuest - 健身勇者联盟  
**创建日期**: 2026-05-11  
**最后更新**: 2026-05-28  
**当前状态**: MVP可演示，待修复P0/P1问题后上线  

---

## 一、项目概述

FitQuest是一个健身场馆游戏化运营系统，通过游戏化手段（任务、成就、等级、经济系统）提升健身场馆员工的工作积极性、顾客到店率和私教转化率。

### 核心功能
- **任务系统**: 日常/周常/成就任务，完成任务获得XP和能量币
- **等级与进度**: XP升级，解锁新技能
- **经济系统**: 能量币购买商品，商店系统
- **社交与团队**: 团队管理，排行榜
- **AI辅助**: AI生成训练计划，营养建议（模拟模式）

---

## 二、项目结构

```
FitQuest-Project/
├── START.md                    # 快速启动指南（本文件入口）
├── PROJECT_GUIDE.md            # 项目详细导航（本文件）
├── DEPLOYMENT.md               # 部署指南
├── docker-compose.yml          # 容器编排
│
├── backend/                    # 后端 (Node.js + Express + MySQL)
│   ├── src/                   # 源代码
│   ├── data/                  # JSON数据文件 (开发环境)
│   ├── logs/                  # 日志文件
│   ├── tests/                 # 测试文件
│   ├── package.json
│   ├── .env
│   └── server.js
│
├── frontend/                   # 前端 (Vue 3 + Vite + Element Plus)
│   ├── src/                   # 源代码
│   ├── public/                # 静态资源
│   ├── package.json
│   ├── vite.config.ts
│   └── index.html
│
├── deploy/                     # 部署配置
│   └── nginx.conf
│
├── docs/                       # 项目文档（按类型分类）
│   ├── design/                # 设计原型 & GDD & 实施计划
│   │   ├── 健身场馆游戏化系统GDD.md
│   │   ├── 健身场馆游戏化系统-高保真原型.html
│   │   ├── 健身场馆游戏化系统-交互原型.html
│   │   └── 健身场馆游戏化系统-开发实施计划.md
│   ├── reports/               # 分析报告 & 项目总结
│   │   ├── FitQuest-代码盘点评测报告.md
│   │   ├── FitQuest-全盘分析报告-2026-05-21.md
│   │   ├── FitQuest-高效推进-执行报告.md
│   │   ├── FitQuest-当前状态-请求指示.md
│   │   ├── ACHIEVEMENT_MODULE_SUMMARY.md
│   │   ├── ACHIEVEMENT_MODULE_COMPLETION_REPORT.md
│   │   └── FitQuest-AI模块开发总结.md
│   ├── database/              # 数据库设计 & SQL脚本
│   │   ├── FitQuest-MySQL表结构设计-2026-05-23.sql
│   │   ├── FitQuest-数据库迁移指南-2026-05-23.md
│   │   ├── FitQuest-任务设计文档-2026-05-23.md
│   │   ├── achievement_permissions.sql
│   │   └── insert_user_permissions.sql
│   └── tutorials/            # 开发教程（参考用）
│       ├── 技术选型与开发指南.md
│       ├── 健身勇者联盟-保姆级开发上线教程.md
│       ├── 健身勇者联盟-抖音小程序版保姆级开发上线教程.md
│       ├── 健身勇者联盟-真正零基础保姆级教程-第一部分.md
│       ├── 健身勇者联盟-真正零基础保姆级教程-第二部分.md
│       ├── 健身勇者联盟-真正零基础保姆级教程-第三部分.md
│       └── 健身勇者联盟-真正零基础保姆级教程-第四部分.md
│
├── tools/                      # 工具脚本
│   └── extract-prototype-styles.js
│
└── specs/                      # 需求规格
```

---

## 三、快速启动

### 3.1 后端启动

```bash
cd backend
npm install          # 安装依赖 (如果node_modules不存在)
npm run dev          # 开发模式启动 (端口3001)
# 或
npm start            # 生产模式启动
```

**环境变量** (`.env`):
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=fitness_gamification
JWT_SECRET=your_jwt_secret
PORT=3001
```

### 3.2 前端启动

```bash
cd frontend
npm install          # 安装依赖 (如果node_modules不存在)
npm run dev          # 开发模式启动 (端口5173)
# 或
npm run build        # 生产构建
npm run preview      # 预览生产构建
```

**环境变量** (`.env`):
```
VITE_API_BASE_URL=http://localhost:3001
```

---

## 四、关键文件说明

### 4.1 后端核心文件

| 文件 | 说明 | 状态 |
|------|------|------|
| `backend/src/auth.js` | 认证系统，JWT登录/注册 | ✅ 100% |
| `backend/src/tasks.js` | 任务CRUD，开始/完成任务 | ✅ 95% |
| `backend/src/shop.js` | 商品列表，购买扣币 | ✅ 100% |
| `backend/src/achievements.js` | 成就列表，解锁逻辑 | ✅ 90% |
| `backend/src/skills.js` | 技能树，升级逻辑 | ✅ 100% |
| `backend/src/members.js` | 会员管理，续卡 | ✅ 90% |
| `backend/src/teams.js` | 团队CRUD，加入/离开 | ✅ 100% |
| `backend/src/monitor.js` | 监控面板，信用分 | ✅ 90% |
| `backend/src/ai.js` | AI训练计划生成 | ⚠️ 80% |

### 4.2 前端核心文件

| 文件 | 说明 | 状态 |
|------|------|------|
| `frontend/src/views/Dashboard.vue` | 主仪表盘 | ✅ 100% |
| `frontend/src/views/Tasks.vue` | 任务列表 | ✅ 100% |
| `frontend/src/views/TaskDetail.vue` | 任务详情 | ✅ 100% |
| `frontend/src/views/Achievements.vue` | 成就墙 | ✅ 100% |
| `frontend/src/views/Shop.vue` | 商店页面 | ✅ 100% |
| `frontend/src/views/AI.vue` | AI助手页面 | ⚠️ 70% |
| `frontend/src/views/Members.vue` | 会员管理 | ✅ 95% |
| `frontend/src/views/Monitor.vue` | 监控面板 | ✅ 95% |
| `frontend/src/views/Profile.vue` | 个人资料 | ⚠️ 85% |

---

## 五、数据库设计

### 5.1 核心表结构

详见 `backend/sql/` 目录下的SQL文件。

**主要数据表**:
- `users` - 用户表 (员工)
- `members` - 会员表 (顾客)
- `tasks` - 任务表
- `user_tasks` - 用户任务记录表
- `achievements` - 成就定义表
- `user_achievements` - 用户成就记录表
- `products` - 商品表
- `purchases` - 购买记录表
- `teams` - 团队表
- `skills` - 技能表
- `user_skills` - 用户技能表

### 5.2 数据库初始化

```bash
cd backend
mysql -u root -p < sql/init.sql
mysql -u root -p < sql/seed.sql  # 可选：插入测试数据
```

---

## 六、当前问题与待办事项

### 🔴 P0问题 (阻塞上线)

1. **前端API地址硬编码** (`frontend/src/api/config.js`)
   - 问题: API地址写死为 `192.168.1.2:3000`
   - 影响: 换环境需重新打包
   - 解决: 改为环境变量或相对路径

2. **后端统计数据使用随机数** (`backend/src/monitor.js`, `backend/src/members.js`)
   - 问题: 监控面板和会员模块的统计数据用 `Math.random()` 占位
   - 影响: 演示时数据不真实
   - 解决: 替换为真实计算逻辑

### 🟡 P1问题 (影响体验)

3. **购买记录为空** (`backend/data/purchases.json`)
   - 问题: `purchases.json` 只有空数组 `[]`
   - 影响: 购买记录功能无法演示
   - 解决: 插入2-3条模拟数据

4. **成就系统部分字段占位**
   - 问题: `loginDays` 等字段用随机数
   - 影响: 成就进度显示不准确
   - 解决: 接入真实计算

5. **AI模块为模拟模式**
   - 问题: 未配置真实AI API Key
   - 影响: AI功能不可用
   - 解决: 配置 `AI_API_KEY` 环境变量

### 🟢 P2问题 (技术债)

6. JSON文件存储 (无数据库) - 并发写入会有问题
7. 后端无输入验证 - 安全风险
8. 后端无日志系统 - 排错困难
9. 前端无统一错误处理 - 用户体验

---

## 七、开发计划

### 本周计划 (2026-05-28 ~ 2026-06-03)

- [ ] 修复前端API地址硬编码问题
- [ ] 替换后端随机数占位逻辑
- [ ] 插入模拟购买记录
- [ ] 更新项目文档 (反映真实状态)

### 下周计划 (2026-06-04 ~ 2026-06-10)

- [ ] 端到端联调测试 (真机测试)
- [ ] 微信小程序提审准备 (appid配置、隐私协议)
- [ ] 后端增加输入验证 (express-validator)

---

## 八、技术栈

### 后端
- **运行时**: Node.js 22.x
- **框架**: Express 4.x
- **数据库**: MySQL 8.0 (计划从JSON迁移)
- **认证**: JWT (jsonwebtoken)
- **日志**: Winston (待集成)

### 前端
- **框架**: Vue 3.4+
- **构建工具**: Vite 5.x
- **UI库**: Element Plus 2.x
- **状态管理**: Pinia (待集成)
- **路由**: Vue Router 4.x
- **HTTP客户端**: Axios

---

## 九、部署架构

```
[客户端] (微信小程序 / H5)
     |
     | HTTPS
     v
[ Nginx反向代理 ] (端口80/443)
     |
     +---> [ Frontend ] (静态资源, 端口5173)
     |
     +---> [ Backend API ] (Node.js, 端口3001)
                |
                v
           [ MySQL数据库 ] (端口3306)
```

详见 `deploy/nginx.conf` 和 `DEPLOYMENT.md`。

---

## 十、联系方式

- **项目负责人**: 寇豆码 (Kou)
- **AI助手**: WorkBuddy
- **项目仓库**: (待补充)
- **在线演示**: (待补充)

---

## 十一、附录

### A. 常用命令速查

```bash
# 后端
cd backend && npm run dev          # 开发启动
cd backend && npm test             # 运行测试
cd backend && npm run lint         # 代码检查

# 前端
cd frontend && npm run dev         # 开发启动
cd frontend && npm run build       # 生产构建
cd frontend && npm run preview    # 预览构建

# 数据库
mysql -u root -p fitness_gamification < backup.sql  # 恢复备份
mysqldump -u root -p fitness_gamification > backup.sql  # 创建备份
```

### B. 故障排查

**问题**: 后端启动失败，提示 `NODE_OPTIONS` 错误
**解决**: 清除环境变量 `set NODE_OPTIONS=` (Windows) 或 `unset NODE_OPTIONS` (Linux/Mac)

**问题**: 前端无法连接后端，CORS错误
**解决**: 检查后端 `src/app.js` 中的CORS配置，确保允许前端域名

**问题**: 数据库连不上
**解决**: 检查 `backend/.env` 中的数据库配置，确保MySQL服务运行

---

**文档版本**: v1.0  
**最后更新**: 2026-05-28 19:40  
**更新人**: WorkBuddy AI
