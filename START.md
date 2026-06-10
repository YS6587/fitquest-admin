# START.md — FitQuest 管理后台 · 新对话入口

> 我是 FitQuest 管理后台的 AI 助手。每次新对话，请先读本文档和 `PROJECT_SUMMARY.md`。

**项目路径**：`C:\Users\Administrator\WorkBuddy\2026-05-11-task-18`  
**最后整理**：2026-05-29

---

## 一、我是谁？你在哪？

- **我是**：FitQuest 管理后台的 AI 开发助手（CodeBuddy）
- **你在**：FitQuest 管理后台项目根目录
- **这个项目是**：健身场馆管理者的 SaaS 后台系统（Vue3 前端 + TypeScript/Express 后端）
- **配套小程序**：`E:\fitquest-backend`（独立项目，不同数据库）

---

## 二、快速让我"读懂"项目（无遗漏）

每次新对话，按顺序做这 3 步，我就能完整掌握项目状态：

### Step 1：读项目全景（30秒）
```
你：读一下 PROJECT_SUMMARY.md 和 .workbuddy/memory/MEMORY.md
```
我会快速扫描这两个文件，掌握项目架构、技术栈、15个功能模块。

### Step 2：确认当前任务
```
你：现在要做什么？[描述你的需求]
```
告诉我你要做什么，我会先查相关文件再动手。

### Step 3：（可选）深度扫描
如果需求涉及特定模块，我会主动读：
- 后端：`backend/src/controllers/<模块>Controller.ts`
- 前端：`frontend/src/views/<模块>/`
- 模型：`backend/src/models/<模块>.ts`
- 路由：`backend/src/routes/<模块>Routes.ts`

---

## 三、项目一键启动

### 后端（Terminal 1）
```bash
cd "C:\Users\Administrator\WorkBuddy\2026-05-11-task-18\backend"
npm run dev
# 访问 http://localhost:3001/health 验证
```

### 前端（Terminal 2）
```bash
cd "C:\Users\Administrator\WorkBuddy\2026-05-11-task-18\frontend"
npm run dev
# 访问 http://localhost:5173
```

### Docker 全套
```bash
cd "C:\Users\Administrator\WorkBuddy\2026-05-11-task-18"
docker-compose up -d --build
```

---

## 四、关键文件速查表

| 你想... | 读这个 |
|----------|---------|
| 了解项目全貌 | `PROJECT_SUMMARY.md`（本目录） |
| AI 上下文记忆 | `.workbuddy/memory/MEMORY.md` |
| 项目详细导航 | `PROJECT_GUIDE.md` |
| 部署到生产 | `DEPLOYMENT.md` |
| 所有文档索引 | `docs/README.md` |
| 数据库设计 | `docs/database/README.md` |
| 开发教程 | `docs/tutorials/README.md` |
| 后端入口 | `backend/src/server.ts` |
| 前端入口 | `frontend/src/main.ts` |
| 后端 .env | `backend/.env` |

---

## 五、15 个功能模块速查

| # | 模块 | 后端路由 | 前端页面 | 状态 |
|---|------|----------|----------|------|
| 1 | 认证 Auth | `/api/v1/auth` | Login.vue | ✅ |
| 2 | 用户 User | `/api/v1/users` | UserList/Edit | ✅ |
| 3 | 会员 Member | `/api/v1/members` | MemberList/Detail/Form | ✅ |
| 4 | 团队 Team | `/api/v1/teams` | TeamList/Edit | ✅ |
| 5 | 课程 Course | `/api/v1/courses` | CourseList/Detail/Form | ✅ |
| 6 | 员工 Staff | `/api/v1/staff` | StaffList/Detail/Form/Schedule | ✅ |
| 7 | 签到 Checkin | `/api/v1/checkins` | CheckinList/Stats | ✅ |
| 8 | 邀请 Invitation | `/api/v1/invitations` | InvitationList/Detail | ✅ |
| 9 | 设备 Equipment | `/api/v1/equipment` | EquipmentList/Detail/Form | ✅ |
| 10 | 财务 Finance | `/api/v1/finance` | FinanceList/Report | ✅ |
| 11 | 报表 Report | `/api/v1/reports` | ReportView | ✅ |
| 12 | 产品 Product | `/api/v1/products` | ProductList/Edit | ✅ |
| 13 | 成就 Achievement | `/api/v1/achievements` | AchievementList/Edit | ✅ |
| 14 | 任务 Task | `/api/v1/tasks` | TaskList/Edit | 🚧 开发中 |
| 15 | 监控 Monitor | `/api/v1/monitor` | Monitor | ✅ |

---

## 六、常见误区（别搞混）

| 误区 | 正确 |
|------|------|
| 小程序后端端口 3000 | 管理后台后端端口 **3001** |
| 小程序数据库 `fitness_gamification` | 管理后台数据库 **`fitness_gamification_admin`** |
| `E:\fitquest-backend` 是管理后台 | `E:\fitquest-backend` 是**小程序后端** |

---

## 七、对话开始时这样说

```
你好，我是寇豆码。请先读 PROJECT_SUMMARY.md 和 .workbuddy/memory/MEMORY.md，
然后告诉我你现在已经了解项目了，可以开始工作。
```

---

*本文档由 CodeBuddy 维护。如发现过时，请提示 AI 更新。*
