# PROJECT_SUMMARY.md — FitQuest 管理后台项目全景

> 本文档是 FitQuest 管理后台项目的完整上下文摘要，供 AI 助手（CodeBuddy）快速了解项目全貌。
> 每次新对话时，AI 应优先读取本文档和 `.workbuddy/memory/MEMORY.md`。

生成时间：2026-06-02 | 项目路径：`C:\Users\Administrator\WorkBuddy\2026-05-11-task-18`

---

## 一、项目是什么？

**FitQuest 健身场馆游戏化管理系统（管理后台）** —— 面向健身场馆管理者的 SaaS 后台系统。

- 场馆管理者用此系统管理会员、员工、课程、财务等
- 会员使用配套的**微信小程序**（路径：`E:\fitquest-backend`）进行签到、查看课程、参与游戏化挑战
- 两个系统共享品牌 "FitQuest"，但**独立部署、独立数据库**

---

## 二、技术架构

```
┌─────────────────────────────────────────────────────┐
│                   浏览器 / 微信小程序                    │
└──────────────────────┬──────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
┌───────▼──────┐            ┌───────▼──────┐
│  管理后台前端  │            │  微信小程序前端  │
│ Vue3+TS+Vite │            │ uni-app+Vue3  │
│ 端口 5173    │            │              │
└───────┬──────┘            └───────┬──────┘
        │                             │
        ▼                             ▼
┌───────────────┐            ┌───────────────┐
│ 管理后台后端   │            │ 小程序后端     │
│ TS+Express    │            │ Node.js/Express│
│ 端口 3001     │            │ 端口 3000     │
└───────┬───────┘            └───────┬───────┘
        │                             │
        ▼                             ▼
┌───────────────┐            ┌───────────────┐
│ MySQL         │            │ MySQL         │
│ fitness_     │            │ fitness_      │
│ gamification_ │            │ gamification  │
│ admin         │            │ (无 _admin)   │
└───────────────┘            └───────────────┘
```

---

## 三、目录结构一览

```
C:\Users\Administrator\WorkBuddy\2026-05-11-task-18\
│
├── START.md                  # ← 新对话第一个要读的文件
├── PROJECT_GUIDE.md         # 项目详细导航
├── DEPLOYMENT.md            # 部署指南
├── docker-compose.yml       # 容器编排
│
├── backend/                  # TypeScript + Node.js + Express + Sequelize
│   ├── src/
│   │   ├── app.ts          # Express 应用（挂载所有路由）
│   │   ├── server.ts       # 服务器入口
│   │   ├── controllers/    # 20个控制器
│   │   ├── models/         # 28个 Sequelize 模型
│   │   ├── routes/         # 19个路由模块
│   │   ├── middleware/     # auth / error / rbac
│   │   ├── config/         # cors / database / jwt
│   │   ├── constants/      # 常量定义
│   │   ├── types/          # TypeScript 类型声明
│   │   └── utils/         # logger / response
│   ├── sql/                # 数据库初始化 SQL
│   ├── scripts/            # DB 工具脚本
│   └── package.json
│
├── frontend/                 # Vue 3 + TypeScript + Element Plus + Vite
│   ├── src/
│   │   ├── App.vue        # 根组件
│   │   ├── main.ts        # 入口
│   │   ├── views/         # 17个功能页面目录
│   │   ├── api/           # 21个 API 调用层
│   │   ├── stores/        # Pinia 状态
│   │   ├── router/       # Vue Router
│   │   └── components/   # 公共组件
│   └── package.json
│
├── deploy/                   # nginx 配置
├── docs/                    # 项目文档（设计/报告/数据库/教程）
│   ├── README.md           # ← 文档总索引（推荐阅读）
│   ├── design/
│   ├── reports/
│   ├── database/
│   └── tutorials/
├── tools/                   # 工具脚本
└── specs/                   # 需求规格
```

---

## 四、19 个功能模块详情

| # | 模块 | 后端路由 | 前端页面 | 模型文件 | 说明 |
|---|------|----------|----------|----------|------|
| 1 | 认证 Auth | `authRoutes.ts` | `Login.vue` | `User.ts`, `FitnessUser.ts` | JWT 登录 |
| 2 | 用户管理 User | `userRoutes.ts` | `UserList/Edit.vue` | `User.ts`, `Role.ts`, `Permission.ts` | 后台用户管理 |
| 3 | 会员管理 Member | `memberRoutes.ts` | `MemberList/Detail/Form.vue` | `Member.ts`, `MemberCardType.ts`, `MemberTag.ts` | 健身会员 |
| 4 | 会员标签 MemberTag | `memberTagRoutes.ts` | `member/tag/` | `MemberTag.ts`, `MemberTagRelation.ts` | 会员标签系统 |
| 5 | 会员卡类型 MemberCardType | `memberCardTypeRoutes.ts` | `member/cardtype/` | `MemberCardType.ts` | 会员卡类型管理 |
| 6 | 团队管理 Team | `teamRoutes.ts` | `TeamList/Edit.vue` | `Team.ts` | 健身团队 |
| 7 | 课程管理 Course | `courseRoutes.ts` | `CourseList/Detail/Form.vue` | `Course.ts`, `CourseType.ts`, `CourseBooking.ts` | 排课系统 |
| 8 | 课程类型 CourseType | `courseTypeRoutes.ts` | `course/type/` | `CourseType.ts` | 课程类型管理 |
| 9 | 员工管理 Staff | `staffRoutes.ts` | `StaffList/Detail/Form/Schedule.vue` | `Staff.ts`, `StaffSchedule.ts` | 教练/员工 |
| 10 | 签到管理 Checkin | `checkinRoutes.ts` | `CheckinList/Stats.vue` | `Checkin.ts` | 会员签到记录 |
| 11 | 邀请管理 Invitation | `invitationRoutes.ts` | `InvitationList/Detail.vue` | `Invitation.ts` | 邀请码/链接 |
| 12 | 设备管理 Equipment | `equipmentRoutes.ts` | `EquipmentList/Detail/Form.vue` | `Equipment.ts`, `EquipmentMaintenance.ts` | 健身设备 |
| 13 | 财务管理 Finance | `financeRoutes.ts` | `FinanceList/Report.vue` | `IncomeRecord.ts`, `ExpenseRecord.ts`, `Transaction.ts` | 收入支出 |
| 14 | 报表 Report | `reportRoutes.ts` | `ReportView.vue` | — | 数据报表 |
| 15 | 产品管理 Product | `productRoutes.ts` | `ProductList/Edit.vue` | `Product.ts` | 会籍产品 |
| 16 | 成就管理 Achievement | `achievementRoutes.ts` | `AchievementList/Edit.vue` | `Achievement.ts` | 游戏化成就 |
| 17 | 任务管理 Task | `taskRoutes.ts` | `TaskList/TaskEdit.vue` | `Task.ts` | 任务系统 ✅ |
| 18 | 通知管理 Notification | `notificationRoutes.ts` | `Notification.vue` | `Notification.ts` | 系统通知 |
| 19 | 监控 Monitor | `monitorRoutes.ts` | `Monitor.vue` | — | 系统监控 |

---

## 五、数据库模型关系

```
User (后台用户) 1──* Role
Role 1──* Permission (通过 RolePermission 中间表)

Member (健身会员) 1──* Checkin
Member 1──* Invitation
Member *──1 MemberCardType

Course 1──* CourseBooking
Course *──1 CourseType
Staff 1──* Course (作为教练)
Staff 1──* StaffSchedule

Team 1──* Member (队长)

Equipment 1──* EquipmentMaintenance

IncomeRecord、ExpenseRecord → Transaction (财务流水)
```

---

## 六、开发环境启动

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

## 七、常见问题 FAQ

**Q：小程序和管理后台是一个项目吗？**
A：不是。小程序在 `E:\fitquest-backend`，管理后台在 `C:\Users\Administrator\WorkBuddy\2026-05-11-task-18`。两个独立仓库、独立数据库。

**Q：后端端口是多少？**
A：管理后台后端 3001，小程序后端 3000。不要搞混。

**Q：数据库名称是什么？**
A：管理后台和小程序已统一使用 `fitness_gamification` 数据库（2026-06-02 统一）。

**Q：前端端口是多少？**
A：Vite dev server 5173。生产构建后由 nginx 服务（Docker 端口 80）。

**Q：任务模块（Task）完成了吗？**
A：已完成。见 `backend/src/controllers/taskController.ts` 和 `frontend/src/views/task/`。

---

## 八、文档导航

| 想了解... | 读这个文件 |
|-----------|------------|
| 快速启动项目 | `START.md` |
| 项目详细结构 | `PROJECT_GUIDE.md` |
| 部署到生产环境 | `DEPLOYMENT.md` |
| 所有文档索引 | `docs/README.md` |
| 设计原型 | `docs/design/README.md` |
| 项目报告 | `docs/reports/README.md` |
| 数据库文档 | `docs/database/README.md` |
| 开发教程 | `docs/tutorials/README.md` |
| AI 上下文记忆 | `.workbuddy/memory/MEMORY.md` |

---

*本文档由 CodeBuddy 于 2026-06-02 更新，基于项目文件扫描结果。如有过时，请提示 AI 重新扫描更新。*
