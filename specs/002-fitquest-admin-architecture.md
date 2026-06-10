# FitQuest 健身勇者联盟 - 店长管理后台架构设计文档

**文档版本**: v1.0
**创建日期**: 2025-01-20
**架构师**: 高见远 (Gao)
**项目**: FitQuest 健身勇者联盟店长管理后台

---

## 一、实现方案 + 框架选型

### 1.1 技术栈决策

基于 PRD 中的技术栈建议和现有系统技术栈，确认以下技术选型：

#### 前端技术栈
- **框架**: Vue 3.4+ (Composition API)
- **UI 组件库**: Element Plus 2.9+
- **状态管理**: Pinia 2.3+
- **路由**: Vue Router 4.5+
- **HTTP 客户端**: Axios 1.7+
- **图表库**: ECharts 5.6+
- **构建工具**: Vite 6.0+
- **类型检查**: TypeScript 5.7+ (推荐使用)
- **代码规范**: ESLint 9.0+ + Prettier 3.5+

#### 后端技术栈
- **运行时**: Node.js 22.x LTS
- **框架**: Express 4.21+
- **ORM**: Sequelize 6.37+ (复用现有后端)
- **数据库**: MySQL 8.0+
- **认证**: JWT (jsonwebtoken 9.0+) + bcrypt 5.1+
- **文件导出**: exceljs 4.4+ (Excel 导出)
- **日志**: winston 3.17+
- **跨域**: cors 2.8+

#### 开发工具链
- **版本控制**: Git
- **包管理**: npm 10.x / pnpm 9.x
- **API 文档**: Swagger/OpenAPI 3.0 (可选，推荐)
- **数据库迁移**: sequelize-cli 6.6+

### 1.2 系统架构图

```mermaid
graph TB
    subgraph "客户端层"
        A[浏览器 - Element Plus UI]
    end
    
    subgraph "前端应用层 (Vue 3 + Vite)"
        B[Vue Router 路由守卫]
        C[Pinia 状态管理]
        D[Axios HTTP 客户端]
        E[Element Plus 组件]
    end
    
    subgraph "后端 API 层 (Node.js + Express)"
        F[认证中间件 JWT]
        G[权限中间件 RBAC]
        H[路由控制器]
        I[业务逻辑层 Service]
        J[数据访问层 Model/ORM]
    end
    
    subgraph "数据库层 (MySQL 8.0)"
        K[(fitness_gamification)]
    end
    
    subgraph "外部服务"
        L[文件存储 - 本地/云]
        M[邮件服务 - 可选]
    end
    
    A -->|HTTP/HTTPS| B
    B --> C
    C --> D
    D -->|API 请求 + JWT Token| F
    E --> D
    
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    
    I -->|文件导出| L
    I -->|通知邮件| M
    
    style A fill:#e1f5ff
    style K fill:#fff4e6
    style L fill:#f0f0f0
    style M fill:#f0f0f0
```

### 1.3 架构模式说明

#### 前端架构模式：MVVM (Model-View-ViewModel)
- **View**: Vue 组件模板 (`.vue` 文件)
- **ViewModel**: Vue 组件逻辑 + Pinia Store
- **Model**: API 接口层 + TypeScript 类型定义

#### 后端架构模式：分层架构 (Layered Architecture)
- **Controller 层**: 处理 HTTP 请求，参数验证，调用 Service
- **Service 层**: 业务逻辑实现，事务管理
- **Model 层**: 数据模型定义，数据库操作 (Sequelize ORM)
- **Middleware 层**: 认证、权限、日志、错误处理

#### 数据流转方式
1. 前端通过 Axios 发送 API 请求 (携带 JWT Token)
2. 后端认证中间件验证 Token 有效性
3. 权限中间件检查用户角色和接口权限
4. 控制器接收请求，调用 Service 层业务逻辑
5. Service 层通过 ORM 操作数据库
6. 数据库返回数据，逐层封装响应
7. 前端接收响应，更新 Pinia Store，刷新视图

---

## 二、文件列表及相对路径

### 2.1 前端文件结构 (frontend/)

```
frontend/
├── index.html                      # 入口 HTML
├── package.json                    # 前端依赖配置
├── vite.config.ts                  # Vite 构建配置
├── tsconfig.json                   # TypeScript 配置
├── env.d.ts                       # 类型声明文件
├── .eslintrc.cjs                  # ESLint 配置
├── .prettierrc.json               # Prettier 配置
├── public/
│   └── favicon.ico                # 网站图标
└── src/
    ├── main.ts                    # 应用入口
    ├── App.vue                    # 根组件
    ├── env.d.ts                   # 环境变量类型声明
    ├── assets/                    # 静态资源
    │   ├── styles/
    │   │   ├── main.scss         # 全局样式
    │   │   ├── variables.scss    # SCSS 变量
    │   │   └── element-override.scss  # Element Plus 主题覆盖
    │   ├── images/
    │   │   └── logo.png          # Logo 图片
    │   └── icons/                # 图标资源
    ├── components/                # 公共组件
    │   ├── common/
    │   │   ├── PageHeader.vue    # 页面标题组件
    │   │   ├── StatusTag.vue     # 状态标签组件
    │   │   ├── SearchForm.vue    # 搜索表单组件
    │   │   └── Pagination.vue    # 分页组件
    │   ├── chart/
    │   │   ├── LineChart.vue     # 折线图组件
    │   │   ├── BarChart.vue      # 柱状图组件
    │   │   ├── PieChart.vue      # 饼图组件
    │   │   └── ChartCard.vue     # 图表卡片组件
    │   └── layout/
    │       ├── AppLayout.vue     # 主布局组件
    │       ├── Sidebar.vue       # 侧边栏菜单
    │       ├── TopHeader.vue     # 顶部导航栏
    │       └── AppMain.vue      # 主内容区
    ├── views/                     # 页面组件
    │   ├── login/
    │   │   └── LoginView.vue     # 登录页
    │   ├── dashboard/
    │   │   └── DashboardView.vue # 仪表盘页
    │   ├── member/
    │   │   ├── MemberList.vue    # 会员列表页
    │   │   ├── MemberDetail.vue  # 会员详情页
    │   │   └── MemberForm.vue   # 会员新增/编辑表单
    │   ├── membership-type/
    │   │   └── MembershipTypeList.vue  # 会员卡类型管理页
    │   ├── course/
    │   │   ├── CourseTypeList.vue     # 课程类型管理页
    │   │   ├── CourseSchedule.vue     # 课程安排页 (日历/列表)
    │   │   └── CourseBookingList.vue  # 课程预约记录页
    │   ├── staff/
    │   │   ├── StaffList.vue      # 员工列表页
    │   │   ├── StaffForm.vue      # 员工新增/编辑表单
    │   │   └── CoachSchedule.vue  # 教练排班页
    │   ├── checkin/
    │   │   └── CheckinList.vue    # 签到记录页
    │   ├── finance/
    │   │   ├── IncomeList.vue     # 收入记录页
    │   │   ├── ExpenseList.vue    # 支出记录页
    │   │   └── FinancialReport.vue # 财务报表页
    │   ├── equipment/
    │   │   ├── EquipmentList.vue       # 设备列表页
    │   │   └── EquipmentMaintenance.vue # 设备维护记录页
    │   ├── report/
    │   │   └── ReportView.vue     # 数据报表页
    │   └── system/
    │       ├── UserManage.vue     # 用户管理页
    │       └── OperationLog.vue   # 操作日志页 (P2)
    ├── router/
    │   ├── index.ts               # 路由配置入口
    │   ├── routes.ts              # 路由定义
    │   └── guards.ts              # 路由守卫
    ├── stores/                    # Pinia Store
    │   ├── index.ts               # Store 入口
    │   ├── user.ts                # 用户状态 Store
    │   ├── member.ts              # 会员状态 Store
    │   ├── course.ts              # 课程状态 Store
    │   ├── finance.ts             # 财务状态 Store
    │   └── app.ts                 # 应用全局状态 Store
    ├── api/                       # API 接口封装
    │   ├── index.ts               # Axios 实例配置
    │   ├── interceptors.ts        # 请求/响应拦截器
    │   ├── auth.ts                # 认证相关 API
    │   ├── member.ts              # 会员相关 API
    │   ├── membershipType.ts      # 会员卡类型 API
    │   ├── course.ts              # 课程相关 API
    │   ├── staff.ts               # 员工相关 API
    │   ├── checkin.ts             # 签到相关 API
    │   ├── finance.ts             # 财务相关 API
    │   ├── equipment.ts           # 设备相关 API
    │   └── report.ts              # 报表相关 API
    ├── types/                     # TypeScript 类型定义
    │   ├── api.ts                 # API 通用类型
    │   ├── auth.ts                # 认证相关类型
    │   ├── member.ts              # 会员相关类型
    │   ├── course.ts              # 课程相关类型
    │   ├── staff.ts               # 员工相关类型
    │   ├── finance.ts             # 财务相关类型
    │   ├── equipment.ts           # 设备相关类型
    │   └── common.ts              # 通用类型
    ├── utils/                     # 工具函数
    │   ├── request.ts             # HTTP 请求封装
    │   ├── auth.ts                # 认证工具函数
    │   ├── storage.ts             # 本地存储工具
    │   ├── format.ts              # 格式化工具
    │   ├── export.ts              # 导出工具 (Excel/PDF)
    │   └── chart.ts               # 图表配置工具
    ├── directives/                # 自定义指令
    │   ├── permission.ts          # 权限指令 (v-permission)
    │   └── index.ts               # 指令注册入口
    ├── hooks/                     # 组合式函数 (Composition API)
    │   ├── useTable.ts            # 表格操作 Hook
    │   ├── useForm.ts             # 表单操作 Hook
    │   └── useChart.ts            # 图表操作 Hook
    └── mock/                      # Mock 数据 (开发阶段)
        ├── index.ts               # Mock 入口
        ├── auth.ts                # 认证 Mock
        ├── member.ts              # 会员 Mock
        └── finance.ts             # 财务 Mock
```

### 2.2 后端文件结构 (backend/)

```
backend/
├── package.json                    # 后端依赖配置
├── tsconfig.json                   # TypeScript 配置
├── .env                            # 环境变量 (本地开发)
├── .env.production                 # 生产环境变量
├── .eslintrc.cjs                   # ESLint 配置
├── nodemon.json                    # Nodemon 配置 (开发热重载)
├── src/
│   ├── app.ts                      # Express 应用入口
│   ├── server.ts                   # 服务器启动文件
│   ├── config/
│   │   ├── index.ts                # 配置入口
│   │   ├── database.ts             # 数据库配置
│   │   ├── jwt.ts                  # JWT 配置
│   │   └── cors.ts                 # CORS 配置
│   ├── controllers/                # 控制器层
│   │   ├── authController.ts       # 认证控制器
│   │   ├── memberController.ts     # 会员控制器
│   │   ├── membershipTypeController.ts  # 会员卡类型控制器
│   │   ├── courseController.ts     # 课程控制器
│   │   ├── staffController.ts      # 员工控制器
│   │   ├── checkinController.ts    # 签到控制器
│   │   ├── financeController.ts    # 财务控制器
│   │   ├── equipmentController.ts  # 设备控制器
│   │   └── reportController.ts     # 报表控制器
│   ├── services/                   # 业务逻辑层
│   │   ├── authService.ts          # 认证服务
│   │   ├── memberService.ts        # 会员服务
│   │   ├── membershipTypeService.ts # 会员卡类型服务
│   │   ├── courseService.ts        # 课程服务
│   │   ├── staffService.ts         # 员工服务
│   │   ├── checkinService.ts       # 签到服务
│   │   ├── financeService.ts       # 财务服务
│   │   ├── equipmentService.ts     # 设备服务
│   │   └── reportService.ts        # 报表服务
│   ├── models/                     # 数据模型层 (Sequelize)
│   │   ├── index.ts                # 模型入口 (关联定义)
│   │   ├── member.ts               # 会员模型
│   │   ├── membershipType.ts       # 会员卡类型模型
│   │   ├── transaction.ts          # 消费记录模型
│   │   ├── courseType.ts           # 课程类型模型
│   │   ├── courseSchedule.ts       # 课程安排模型
│   │   ├── courseBooking.ts        # 课程预约模型
│   │   ├── staff.ts                # 员工模型
│   │   ├── coachSchedule.ts       # 教练排班模型
│   │   ├── checkin.ts              # 签到记录模型
│   │   ├── equipment.ts            # 设备模型
│   │   ├── equipmentMaintenance.ts # 设备维护记录模型
│   │   ├── incomeRecord.ts         # 收入记录模型
│   │   ├── expenseRecord.ts        # 支出记录模型
│   │   └── user.ts                 # 用户账号模型
│   ├── routes/                     # 路由定义
│   │   ├── index.ts                # 路由入口
│   │   ├── authRoutes.ts           # 认证路由
│   │   ├── memberRoutes.ts         # 会员路由
│   │   ├── membershipTypeRoutes.ts # 会员卡类型路由
│   │   ├── courseRoutes.ts         # 课程路由
│   │   ├── staffRoutes.ts          # 员工路由
│   │   ├── checkinRoutes.ts        # 签到路由
│   │   ├── financeRoutes.ts        # 财务路由
│   │   ├── equipmentRoutes.ts      # 设备路由
│   │   └── reportRoutes.ts         # 报表路由
│   ├── middleware/                 # 中间件
│   │   ├── authMiddleware.ts       # 认证中间件 (JWT 验证)
│   │   ├── permissionMiddleware.ts # 权限中间件 (RBAC)
│   │   ├── errorMiddleware.ts      # 错误处理中间件
│   │   ├── validationMiddleware.ts # 参数验证中间件
│   │   └── loggingMiddleware.ts    # 请求日志中间件
│   ├── utils/                      # 工具函数
│   │   ├── jwt.ts                  # JWT 工具函数
│   │   ├── bcrypt.ts               # 密码加密工具
│   │   ├── response.ts             # 响应格式化工具
│   │   ├── validator.ts            # 参数验证工具
│   │   ├── export.ts               # 导出工具 (Excel)
│   │   ├── logger.ts               # 日志工具 (Winston)
│   │   └── date.ts                 # 日期处理工具
│   ├── types/                      # TypeScript 类型定义
│   │   ├── express.d.ts            # Express 扩展类型声明
│   │   ├── auth.ts                 # 认证相关类型
│   │   ├── api.ts                  # API 通用类型
│   │   └── models.ts               # 数据模型类型
│   ├── constants/                   # 常量定义
│   │   ├── roles.ts                # 角色常量
│   │   ├── permissions.ts          # 权限点常量
│   │   ├── status.ts               # 状态枚举常量
│   │   └── errors.ts               # 错误码常量
│   ├── validators/                 # 请求参数验证器
│   │   ├── authValidator.ts        # 认证验证器
│   │   ├── memberValidator.ts      # 会员验证器
│   │   ├── courseValidator.ts      # 课程验证器
│   │   ├── financeValidator.ts     # 财务验证器
│   │   └── commonValidator.ts      # 通用验证器
│   └── migrations/                 # 数据库迁移文件
│       ├── 001-create-members.js
│       ├── 002-create-membership-types.js
│       ├── 003-create-transactions.js
│       ├── 004-create-course-types.js
│       ├── 005-create-course-schedules.js
│       ├── 006-create-course-bookings.js
│       ├── 007-create-staff.js
│       ├── 008-create-coach-schedules.js
│       ├── 009-create-checkins.js
│       ├── 010-create-equipment.js
│       ├── 011-create-equipment-maintenance.js
│       ├── 012-create-income-records.js
│       ├── 013-create-expense-records.js
│       └── 014-create-users.js
└── tests/                          # 测试文件
    ├── unit/
    └── integration/
```

### 2.3 数据库迁移文件 (SQL)

由于使用 Sequelize ORM，数据库表结构通过 Model 定义和 Migration 文件管理。初始建表 SQL 可通过 Sequelize CLI 自动生成，也可手动编写 `init-database.sql` 用于初始化数据库。

```
database/
├── init-database.sql              # 初始化数据库 SQL (创建数据库、用户)
├── seeders/                       # 种子数据 (初始测试数据)
│   ├── 001-seed-members.js
│   ├── 002-seed-staff.js
│   └── 003-seed-users.js
└── schemas/                       # 数据库 Schema 文档 (手动维护)
    └── fitquest-admin-schema.md   # 完整数据库设计文档
```

---

## 三、数据结构和接口（类图）

### 3.1 数据库表设计

基于 PRD 中的数据模型初稿，输出完整的 MySQL 建表 SQL。

#### 3.1.1 完整建表 SQL

```sql
-- FitQuest 健身勇者联盟店长管理后台数据库初始化脚本
-- 数据库名: fitness_gamification_admin (或复用 fitness_gamification)
-- 字符集: utf8mb4
-- 存储引擎: InnoDB

-- 创建数据库 (如果不存在)
CREATE DATABASE IF NOT EXISTS `fitness_gamification` 
  DEFAULT CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE `fitness_gamification`;

-- 设置时区
SET time_zone = '+08:00';

-- ============================================================
-- 1. 会员卡类型表 (membership_types)
-- ============================================================
CREATE TABLE `membership_types` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` VARCHAR(100) NOT NULL COMMENT '类型名称（月卡/季卡/年卡）',
  `duration_days` INT NOT NULL COMMENT '有效天数',
  `price` DECIMAL(10, 2) NOT NULL COMMENT '价格',
  `description` TEXT COMMENT '描述',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态：active-启用, inactive-停用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员卡类型表';

-- ============================================================
-- 2. 会员表 (members)
-- ============================================================
CREATE TABLE `members` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` VARCHAR(100) NOT NULL COMMENT '姓名',
  `phone` VARCHAR(20) NOT NULL COMMENT '手机号',
  `avatar_url` VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
  `membership_type_id` INT UNSIGNED DEFAULT NULL COMMENT '会员卡类型ID',
  `membership_expiry` DATE DEFAULT NULL COMMENT '会员卡到期日期',
  `status` ENUM('active', 'expired', 'suspended') NOT NULL DEFAULT 'active' COMMENT '状态：active-正常, expired-已过期, suspended-已停用',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`),
  KEY `fk_membership_type_id` (`membership_type_id`),
  KEY `idx_status` (`status`),
  KEY `idx_membership_expiry` (`membership_expiry`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_members_membership_type` FOREIGN KEY (`membership_type_id`) REFERENCES `membership_types` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员表';

-- ============================================================
-- 3. 消费记录表 (transactions)
-- ============================================================
CREATE TABLE `transactions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '会员ID',
  `type` ENUM('recharge', 'course_purchase', 'renewal', 'refund') NOT NULL COMMENT '类型：recharge-充值, course_purchase-购课, renewal-续费, refund-退款',
  `amount` DECIMAL(10, 2) NOT NULL COMMENT '金额',
  `payment_method` ENUM('cash', 'card', 'wechat', 'alipay') NOT NULL COMMENT '支付方式：cash-现金, card-刷卡, wechat-微信, alipay-支付宝',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '描述',
  `operator_id` INT UNSIGNED DEFAULT NULL COMMENT '操作人ID (users表)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `fk_member_id` (`member_id`),
  KEY `fk_operator_id` (`operator_id`),
  KEY `idx_type` (`type`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_transactions_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_transactions_operator` FOREIGN KEY (`operator_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='消费记录表';

-- ============================================================
-- 4. 课程类型表 (course_types)
-- ============================================================
CREATE TABLE `course_types` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` VARCHAR(100) NOT NULL COMMENT '课程名称',
  `duration_minutes` INT NOT NULL COMMENT '时长（分钟）',
  `max_capacity` INT NOT NULL COMMENT '最大人数',
  `color_code` VARCHAR(7) NOT NULL DEFAULT '#409EFF' COMMENT '日历显示颜色（十六进制）',
  `description` TEXT COMMENT '课程描述',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态：active-启用, inactive-停用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='课程类型表';

-- ============================================================
-- 5. 课程安排表 (course_schedules)
-- ============================================================
CREATE TABLE `course_schedules` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `course_type_id` INT UNSIGNED NOT NULL COMMENT '课程类型ID',
  `coach_id` INT UNSIGNED NOT NULL COMMENT '教练ID',
  `room` VARCHAR(100) NOT NULL COMMENT '教室',
  `schedule_date` DATE NOT NULL COMMENT '日期',
  `start_time` TIME NOT NULL COMMENT '开始时间',
  `end_time` TIME NOT NULL COMMENT '结束时间',
  `status` ENUM('scheduled', 'ongoing', 'completed', 'cancelled') NOT NULL DEFAULT 'scheduled' COMMENT '状态：scheduled-已安排, ongoing-进行中, completed-已完成, cancelled-已取消',
  `cancel_reason` VARCHAR(255) DEFAULT NULL COMMENT '取消原因',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `fk_course_type_id` (`course_type_id`),
  KEY `fk_coach_id` (`coach_id`),
  KEY `idx_schedule_date` (`schedule_date`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_schedules_course_type` FOREIGN KEY (`course_type_id`) REFERENCES `course_types` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_schedules_coach` FOREIGN KEY (`coach_id`) REFERENCES `staff` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='课程安排表';

-- ============================================================
-- 6. 课程预约表 (course_bookings)
-- ============================================================
CREATE TABLE `course_bookings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `course_schedule_id` INT UNSIGNED NOT NULL COMMENT '课程安排ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '会员ID',
  `booking_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '预约时间',
  `status` ENUM('booked', 'attended', 'cancelled', 'no_show') NOT NULL DEFAULT 'booked' COMMENT '状态：booked-已预约, attended-已出勤, cancelled-已取消, no_show-未到场',
  `cancel_reason` VARCHAR(255) DEFAULT NULL COMMENT '取消原因',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_schedule_member` (`course_schedule_id`, `member_id`),
  KEY `fk_schedule_id` (`course_schedule_id`),
  KEY `fk_member_id` (`member_id`),
  KEY `idx_status` (`status`),
  KEY `idx_booking_time` (`booking_time`),
  CONSTRAINT `fk_bookings_schedule` FOREIGN KEY (`course_schedule_id`) REFERENCES `course_schedules` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_bookings_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='课程预约表';

-- ============================================================
-- 7. 员工/教练表 (staff)
-- ============================================================
CREATE TABLE `staff` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` VARCHAR(100) NOT NULL COMMENT '姓名',
  `phone` VARCHAR(20) NOT NULL COMMENT '手机号',
  `avatar_url` VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
  `position` VARCHAR(100) NOT NULL COMMENT '职位',
  `role` ENUM('owner', 'coach', 'reception') NOT NULL COMMENT '角色：owner-店长, coach-教练, reception-前台',
  `hire_date` DATE NOT NULL COMMENT '入职日期',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态：active-在职, inactive-离职',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`),
  KEY `idx_role` (`role`),
  KEY `idx_status` (`status`),
  KEY `idx_hire_date` (`hire_date`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='员工/教练表';

-- ============================================================
-- 8. 教练排班表 (coach_schedules)
-- ============================================================
CREATE TABLE `coach_schedules` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `coach_id` INT UNSIGNED NOT NULL COMMENT '教练ID',
  `day_of_week` TINYINT NOT NULL COMMENT '星期几（1=周一，7=周日）',
  `start_time` TIME NOT NULL COMMENT '开始时间',
  `end_time` TIME NOT NULL COMMENT '结束时间',
  `effective_date` DATE NOT NULL COMMENT '生效日期',
  `expiry_date` DATE DEFAULT NULL COMMENT '失效日期（NULL表示长期有效）',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `fk_coach_id` (`coach_id`),
  KEY `idx_day_of_week` (`day_of_week`),
  KEY `idx_effective_date` (`effective_date`),
  KEY `idx_expiry_date` (`expiry_date`),
  CONSTRAINT `fk_coach_schedules_coach` FOREIGN KEY (`coach_id`) REFERENCES `staff` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='教练排班表';

-- ============================================================
-- 9. 签到记录表 (checkins)
-- ============================================================
CREATE TABLE `checkins` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `member_id` INT UNSIGNED NOT NULL COMMENT '会员ID',
  `checkin_time` DATETIME NOT NULL COMMENT '签到时间',
  `checkin_method` ENUM('reception', 'self_service', 'mobile') NOT NULL COMMENT '签到方式：reception-前台, self_service-自助, mobile-手机',
  `checked_by` INT UNSIGNED DEFAULT NULL COMMENT '操作人ID（前台或系统）',
  `remark` VARCHAR(255) DEFAULT NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `fk_member_id` (`member_id`),
  KEY `fk_checked_by` (`checked_by`),
  KEY `idx_checkin_time` (`checkin_time`),
  KEY `idx_checkin_method` (`checkin_method`),
  CONSTRAINT `fk_checkins_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_checkins_checked_by` FOREIGN KEY (`checked_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='签到记录表';

-- ============================================================
-- 10. 设备表 (equipment)
-- ============================================================
CREATE TABLE `equipment` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` VARCHAR(100) NOT NULL COMMENT '设备名称',
  `model` VARCHAR(100) DEFAULT NULL COMMENT '型号',
  `purchase_date` DATE DEFAULT NULL COMMENT '购买日期',
  `location` VARCHAR(100) DEFAULT NULL COMMENT '位置',
  `status` ENUM('normal', 'maintenance', 'broken', 'retired') NOT NULL DEFAULT 'normal' COMMENT '状态：normal-正常, maintenance-维修中, broken-损坏, retired-已报废',
  `last_maintenance_date` DATE DEFAULT NULL COMMENT '上次维护日期',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_location` (`location`),
  KEY `idx_purchase_date` (`purchase_date`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='设备表';

-- ============================================================
-- 11. 设备维护记录表 (equipment_maintenance)
-- ============================================================
CREATE TABLE `equipment_maintenance` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `equipment_id` INT UNSIGNED NOT NULL COMMENT '设备ID',
  `maintenance_date` DATE NOT NULL COMMENT '维护日期',
  `description` TEXT NOT NULL COMMENT '维护内容',
  `cost` DECIMAL(10, 2) DEFAULT NULL COMMENT '费用',
  `handler` VARCHAR(100) NOT NULL COMMENT '负责人',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `fk_equipment_id` (`equipment_id`),
  KEY `idx_maintenance_date` (`maintenance_date`),
  CONSTRAINT `fk_maintenance_equipment` FOREIGN KEY (`equipment_id`) REFERENCES `equipment` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='设备维护记录表';

-- ============================================================
-- 12. 收入记录表 (income_records)
-- ============================================================
CREATE TABLE `income_records` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `date` DATE NOT NULL COMMENT '日期',
  `amount` DECIMAL(10, 2) NOT NULL COMMENT '金额',
  `type` ENUM('membership', 'course', 'merchandise', 'other') NOT NULL COMMENT '类型：membership-会员费, course-课程费, merchandise-商品, other-其他',
  `payment_method` ENUM('cash', 'card', 'wechat', 'alipay') NOT NULL COMMENT '支付方式：cash-现金, card-刷卡, wechat-微信, alipay-支付宝',
  `member_id` INT UNSIGNED DEFAULT NULL COMMENT '会员ID（可选）',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '描述',
  `operator_id` INT UNSIGNED DEFAULT NULL COMMENT '操作人ID (users表)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `fk_member_id` (`member_id`),
  KEY `fk_operator_id` (`operator_id`),
  KEY `idx_date` (`date`),
  KEY `idx_type` (`type`),
  KEY `idx_payment_method` (`payment_method`),
  CONSTRAINT `fk_income_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_income_operator` FOREIGN KEY (`operator_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收入记录表';

-- ============================================================
-- 13. 支出记录表 (expense_records)
-- ============================================================
CREATE TABLE `expense_records` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `date` DATE NOT NULL COMMENT '日期',
  `amount` DECIMAL(10, 2) NOT NULL COMMENT '金额',
  `type` ENUM('salary', 'rent', 'utilities', 'equipment', 'marketing', 'other') NOT NULL COMMENT '类型：salary-工资, rent-租金, utilities-水电, equipment-设备, marketing-营销, other-其他',
  `description` VARCHAR(255) NOT NULL COMMENT '描述',
  `operator_id` INT UNSIGNED DEFAULT NULL COMMENT '操作人ID (users表)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `fk_operator_id` (`operator_id`),
  KEY `idx_date` (`date`),
  KEY `idx_type` (`type`),
  CONSTRAINT `fk_expense_operator` FOREIGN KEY (`operator_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='支出记录表';

-- ============================================================
-- 14. 用户账号表 (users) - 用于后台登录
-- ============================================================
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `username` VARCHAR(100) NOT NULL COMMENT '用户名（手机号或邮箱）',
  `password_hash` VARCHAR(255) NOT NULL COMMENT '密码哈希',
  `staff_id` INT UNSIGNED DEFAULT NULL COMMENT '关联员工ID',
  `role` ENUM('owner', 'coach', 'reception') NOT NULL COMMENT '角色：owner-店长, coach-教练, reception-前台',
  `last_login_at` DATETIME DEFAULT NULL COMMENT '上次登录时间',
  `login_attempts` INT NOT NULL DEFAULT 0 COMMENT '登录失败次数',
  `lock_until` DATETIME DEFAULT NULL COMMENT '锁定截止时间',
  `status` ENUM('active', 'locked') NOT NULL DEFAULT 'active' COMMENT '状态：active-正常, locked-已锁定',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_staff_id` (`staff_id`),
  KEY `idx_role` (`role`),
  KEY `idx_status` (`status`),
  KEY `idx_last_login_at` (`last_login_at`),
  CONSTRAINT `fk_users_staff` FOREIGN KEY (`staff_id`) REFERENCES `staff` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户账号表（后台登录）';

-- ============================================================
-- 创建索引和优化
-- ============================================================

-- 为常用查询字段创建组合索引
CREATE INDEX `idx_members_status_expiry` ON `members` (`status`, `membership_expiry`);
CREATE INDEX `idx_course_schedules_date_status` ON `course_schedules` (`schedule_date`, `status`);
CREATE INDEX `idx_course_bookings_schedule_status` ON `course_bookings` (`course_schedule_id`, `status`);
CREATE INDEX `idx_checkins_member_time` ON `checkins` (`member_id`, `checkin_time`);
CREATE INDEX `idx_income_date_type` ON `income_records` (`date`, `type`);
CREATE INDEX `idx_expense_date_type` ON `expense_records` (`date`, `type`);

-- ============================================================
-- 插入初始数据 (可选)
-- ============================================================

-- 插入默认管理员账号 (用户名: admin, 密码: admin123)
-- 密码哈希需要通过 bcrypt 生成，这里只是一个示例
INSERT INTO `staff` (`name`, `phone`, `position`, `role`, `hire_date`, `status`) 
VALUES ('系统管理员', '13800138000', '店长', 'owner', CURDATE(), 'active');

-- 假设上面插入的 staff id 为 1
INSERT INTO `users` (`username`, `password_hash`, `staff_id`, `role`, `status`) 
VALUES ('admin', '$2b$10$YourBcryptHashHere', 1, 'owner', 'active');

-- 提交事务
COMMIT;
```

#### 3.1.2 数据库表关系图 (Mermaid ER 图)

```mermaid
erDiagram
    members ||--o{ transactions : "has many"
    members ||--o{ course_bookings : "books"
    members ||--o{ checkins : "checks in"
    members }o--|| membership_types : "has membership type"
    
    membership_types ||--o{ members : "used by"
    
    course_types ||--o{ course_schedules : "has schedules"
    course_schedules ||--o{ course_bookings : "has bookings"
    staff ||--o{ course_schedules : "teaches"
    
    course_bookings }o--|| members : "booked by"
    course_bookings }o--|| course_schedules : "for schedule"
    
    staff ||--o{ coach_schedules : "has schedules"
    staff ||--o{ course_schedules : "teaches"
    staff ||--o|| users : "login account"
    
    checkins }o--|| members : "checked in"
    checkins }o--|| users : "checked by"
    
    equipment ||--o{ equipment_maintenance : "has maintenance records"
    
    income_records }o--|| members : "from member"
    income_records }o--|| users : "recorded by"
    
    expense_records }o--|| users : "recorded by"
    
    users }o--|| staff : "belongs to"
    
    members {
        int id PK
        string name
        string phone
        string avatar_url
        int membership_type_id FK
        date membership_expiry
        enum status
        string remark
        datetime created_at
        datetime updated_at
    }
    
    membership_types {
        int id PK
        string name
        int duration_days
        decimal price
        text description
        enum status
        datetime created_at
        datetime updated_at
    }
    
    transactions {
        int id PK
        int member_id FK
        enum type
        decimal amount
        enum payment_method
        string description
        int operator_id FK
        datetime created_at
        datetime updated_at
    }
    
    course_types {
        int id PK
        string name
        int duration_minutes
        int max_capacity
        string color_code
        text description
        enum status
        datetime created_at
        datetime updated_at
    }
    
    course_schedules {
        int id PK
        int course_type_id FK
        int coach_id FK
        string room
        date schedule_date
        time start_time
        time end_time
        enum status
        string cancel_reason
        datetime created_at
        datetime updated_at
    }
    
    course_bookings {
        int id PK
        int course_schedule_id FK
        int member_id FK
        datetime booking_time
        enum status
        string cancel_reason
        datetime created_at
        datetime updated_at
    }
    
    staff {
        int id PK
        string name
        string phone
        string avatar_url
        string position
        enum role
        date hire_date
        enum status
        string remark
        datetime created_at
        datetime updated_at
    }
    
    coach_schedules {
        int id PK
        int coach_id FK
        int day_of_week
        time start_time
        time end_time
        date effective_date
        date expiry_date
        datetime created_at
        datetime updated_at
    }
    
    checkins {
        int id PK
        int member_id FK
        datetime checkin_time
        enum checkin_method
        int checked_by FK
        string remark
        datetime created_at
        datetime updated_at
    }
    
    equipment {
        int id PK
        string name
        string model
        date purchase_date
        string location
        enum status
        date last_maintenance_date
        string remark
        datetime created_at
        datetime updated_at
    }
    
    equipment_maintenance {
        int id PK
        int equipment_id FK
        date maintenance_date
        text description
        decimal cost
        string handler
        datetime created_at
        datetime updated_at
    }
    
    income_records {
        int id PK
        date date
        decimal amount
        enum type
        enum payment_method
        int member_id FK
        string description
        int operator_id FK
        datetime created_at
        datetime updated_at
    }
    
    expense_records {
        int id PK
        date date
        decimal amount
        enum type
        string description
        int operator_id FK
        datetime created_at
        datetime updated_at
    }
    
    users {
        int id PK
        string username
        string password_hash
        int staff_id FK
        enum role
        datetime last_login_at
        int login_attempts
        datetime lock_until
        enum status
        datetime created_at
        datetime updated_at
    }
```

### 3.2 API 接口设计

#### 3.2.1 API 设计原则

1. **RESTful 风格**: 使用标准的 HTTP 方法 (GET/POST/PUT/DELETE)
2. **统一响应格式**: 所有 API 返回统一的数据结构
3. **认证方式**: JWT Token 放在 Authorization Header 中
4. **权限控制**: 基于角色的访问控制 (RBAC)
5. **版本管理**: API 路径包含版本号 (如 `/api/v1/...`)
6. **分页**: 列表接口支持分页、排序、筛选

#### 3.2.2 统一响应格式

```typescript
// 成功响应
{
  "code": 200,
  "message": " success",
  "data": { ... }
}

// 错误响应
{
  "code": 400,
  "message": "Invalid parameters",
  "errors": [ ... ]
}

// 分页响应
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [ ... ],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

#### 3.2.3 完整 API 接口列表

##### 认证相关 API (`/api/v1/auth`)

| 接口路径 | 方法 | 描述 | 认证要求 | 权限要求 |
|---------|------|------|---------|---------|
| `/api/v1/auth/login` | POST | 用户登录 | 无需认证 | 公开 |
| `/api/v1/auth/logout` | POST | 用户登出 | 需要 JWT | 所有角色 |
| `/api/v1/auth/refresh` | POST | 刷新 Token | 需要 Refresh Token | 所有角色 |
| `/api/v1/auth/change-password` | PUT | 修改密码 | 需要 JWT | 所有角色 |

**登录请求示例**:
```json
POST /api/v1/auth/login
{
  "username": "admin",
  "password": "admin123"
}
```

**登录响应示例**:
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 604800,
    "user": {
      "id": 1,
      "username": "admin",
      "role": "owner",
      "staff": {
        "id": 1,
        "name": "系统管理员",
        "phone": "13800138000"
      }
    }
  }
}
```

##### 会员管理 API (`/api/v1/members`)

| 接口路径 | 方法 | 描述 | 认证要求 | 权限要求 |
|---------|------|------|---------|---------|
| `/api/v1/members` | GET | 获取会员列表 (分页、筛选、搜索) | 需要 JWT | owner, reception |
| `/api/v1/members/:id` | GET | 获取会员详情 | 需要 JWT | owner, reception |
| `/api/v1/members` | POST | 创建新会员 | 需要 JWT | owner, reception |
| `/api/v1/members/:id` | PUT | 更新会员信息 | 需要 JWT | owner, reception |
| `/api/v1/members/:id` | DELETE | 删除会员 (软删除/停用) | 需要 JWT | owner |
| `/api/v1/members/:id/transactions` | GET | 获取会员消费记录 | 需要 JWT | owner, reception |
| `/api/v1/members/expiring` | GET | 获取即将到期会员列表 | 需要 JWT | owner, reception |

**获取会员列表请求示例**:
```
GET /api/v1/members?page=1&pageSize=20&keyword=张三&membershipType=1&status=active
```

**获取会员列表响应示例**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": 1,
        "name": "张三",
        "phone": "13800138001",
        "avatarUrl": "/uploads/avatars/1.jpg",
        "membershipType": {
          "id": 1,
          "name": "月卡",
          "price": 299.00
        },
        "membershipExpiry": "2025-02-20",
        "status": "active",
        "createdAt": "2025-01-20T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

##### 会员卡类型 API (`/api/v1/membership-types`)

| 接口路径 | 方法 | 描述 | 认证要求 | 权限要求 |
|---------|------|------|---------|---------|
| `/api/v1/membership-types` | GET | 获取会员卡类型列表 | 需要 JWT | owner, reception |
| `/api/v1/membership-types/:id` | GET | 获取会员卡类型详情 | 需要 JWT | owner, reception |
| `/api/v1/membership-types` | POST | 创建会员卡类型 | 需要 JWT | owner |
| `/api/v1/membership-types/:id` | PUT | 更新会员卡类型 | 需要 JWT | owner |
| `/api/v1/membership-types/:id` | DELETE | 删除会员卡类型 | 需要 JWT | owner |

##### 课程管理 API (`/api/v1/courses`)

| 接口路径 | 方法 | 描述 | 认证要求 | 权限要求 |
|---------|------|------|---------|---------|
| `/api/v1/courses/types` | GET | 获取课程类型列表 | 需要 JWT | owner, coach, reception |
| `/api/v1/courses/types` | POST | 创建课程类型 | 需要 JWT | owner |
| `/api/v1/courses/types/:id` | PUT | 更新课程类型 | 需要 JWT | owner |
| `/api/v1/courses/types/:id` | DELETE | 删除课程类型 | 需要 JWT | owner |
| `/api/v1/courses/schedules` | GET | 获取课程安排列表 (支持日期范围、教练、课程类型筛选) | 需要 JWT | owner, coach, reception |
| `/api/v1/courses/schedules` | POST | 创建课程安排 | 需要 JWT | owner, reception |
| `/api/v1/courses/schedules/:id` | GET | 获取课程安排详情 | 需要 JWT | owner, coach, reception |
| `/api/v1/courses/schedules/:id` | PUT | 更新课程安排 | 需要 JWT | owner, reception |
| `/api/v1/courses/schedules/:id` | DELETE | 取消课程安排 | 需要 JWT | owner, reception |
| `/api/v1/courses/schedules/:id/bookings` | GET | 获取课程预约名单 | 需要 JWT | owner, coach, reception |
| `/api/v1/courses/bookings` | GET | 获取课程预约记录列表 | 需要 JWT | owner, coach, reception |
| `/api/v1/courses/bookings/:id` | PUT | 更新预约状态 (签到/取消) | 需要 JWT | owner, reception |

##### 员工/教练管理 API (`/api/v1/staff`)

| 接口路径 | 方法 | 描述 | 认证要求 | 权限要求 |
|---------|------|------|---------|---------|
| `/api/v1/staff` | GET | 获取员工列表 | 需要 JWT | owner |
| `/api/v1/staff/:id` | GET | 获取员工详情 | 需要 JWT | owner |
| `/api/v1/staff` | POST | 创建员工 | 需要 JWT | owner |
| `/api/v1/staff/:id` | PUT | 更新员工信息 | 需要 JWT | owner |
| `/api/v1/staff/:id` | DELETE | 停用员工 | 需要 JWT | owner |
| `/api/v1/staff/coaches/schedules` | GET | 获取教练排班列表 | 需要 JWT | owner, coach |
| `/api/v1/staff/coaches/schedules` | POST | 创建/更新教练排班 | 需要 JWT | owner |
| `/api/v1/staff/coaches/schedules/copy` | POST | 复制上周排班 | 需要 JWT | owner |

##### 签到管理 API (`/api/v1/checkins`)

| 接口路径 | 方法 | 描述 | 认证要求 | 权限要求 |
|---------|------|------|---------|---------|
| `/api/v1/checkins` | GET | 获取签到记录列表 (支持日期范围、会员筛选) | 需要 JWT | owner, reception |
| `/api/v1/checkins` | POST | 手动补签 | 需要 JWT | owner, reception |
| `/api/v1/checkins/statistics` | GET | 获取签到统计 (日/周/月维度) | 需要 JWT | owner, reception |
| `/api/v1/checkins/:id` | DELETE | 删除签到记录 | 需要 JWT | owner |

##### 财务管理 API (`/api/v1/finance`)

| 接口路径 | 方法 | 描述 | 认证要求 | 权限要求 |
|---------|------|------|---------|---------|
| `/api/v1/finance/income` | GET | 获取收入记录列表 | 需要 JWT | owner, reception |
| `/api/v1/finance/income` | POST | 创建收入记录 | 需要 JWT | owner, reception |
| `/api/v1/finance/income/:id` | PUT | 更新收入记录 | 需要 JWT | owner, reception |
| `/api/v1/finance/income/:id` | DELETE | 删除收入记录 | 需要 JWT | owner |
| `/api/v1/finance/expense` | GET | 获取支出记录列表 | 需要 JWT | owner |
| `/api/v1/finance/expense` | POST | 创建支出记录 | 需要 JWT | owner |
| `/api/v1/finance/expense/:id` | PUT | 更新支出记录 | 需要 JWT | owner |
| `/api/v1/finance/expense/:id` | DELETE | 删除支出记录 | 需要 JWT | owner |
| `/api/v1/finance/report` | GET | 获取财务报表 (支持日期范围) | 需要 JWT | owner |
| `/api/v1/finance/report/export` | GET | 导出财务报表 Excel | 需要 JWT | owner |

##### 设备管理 API (`/api/v1/equipment`)

| 接口路径 | 方法 | 描述 | 认证要求 | 权限要求 |
|---------|------|------|---------|---------|
| `/api/v1/equipment` | GET | 获取设备列表 | 需要 JWT | owner, reception |
| `/api/v1/equipment/:id` | GET | 获取设备详情 | 需要 JWT | owner, reception |
| `/api/v1/equipment` | POST | 创建设备 | 需要 JWT | owner |
| `/api/v1/equipment/:id` | PUT | 更新设备信息 | 需要 JWT | owner |
| `/api/v1/equipment/:id` | DELETE | 报废设备 | 需要 JWT | owner |
| `/api/v1/equipment/:id/maintenance` | GET | 获取设备维护记录 | 需要 JWT | owner, reception |
| `/api/v1/equipment/:id/maintenance` | POST | 创建设备维护记录 | 需要 JWT | owner |

##### 数据报表 API (`/api/v1/reports`)

| 接口路径 | 方法 | 描述 | 认证要求 | 权限要求 |
|---------|------|------|---------|---------|
| `/api/v1/reports/member-growth` | GET | 会员增长趋势 | 需要 JWT | owner |
| `/api/v1/reports/income-statistics` | GET | 收入统计 | 需要 JWT | owner |
| `/api/v1/reports/course-popularity` | GET | 课程热度分析 | 需要 JWT | owner, coach |
| `/api/v1/reports/checkin-rate` | GET | 签到率趋势 | 需要 JWT | owner |
| `/api/v1/reports/dashboard` | GET | 仪表盘数据 | 需要 JWT | owner, coach, reception |

#### 3.2.4 权限矩阵

| 功能模块 | 接口 | owner (店长) | coach (教练) | reception (前台) |
|---------|------|------------|-------------|-----------------|
| 认证 | 登录/登出/改密 | ✅ | ✅ | ✅ |
| 仪表盘 | 查看 | ✅ | ✅ | ✅ |
| 会员管理 | 查看列表/详情 | ✅ | ❌ | ✅ |
| 会员管理 | 创建/编辑/删除 | ✅ | ❌ | ✅ |
| 会员卡类型 | 全部操作 | ✅ | ❌ | ❌ |
| 课程类型 | 查看 | ✅ | ✅ | ✅ |
| 课程类型 | 创建/编辑/删除 | ✅ | ❌ | ❌ |
| 课程安排 | 查看 | ✅ | ✅ | ✅ |
| 课程安排 | 创建/编辑/取消 | ✅ | ❌ | ✅ |
| 课程预约 | 查看名单 | ✅ | ✅ | ✅ |
| 课程预约 | 更新状态 | ✅ | ❌ | ✅ |
| 员工管理 | 查看/创建/编辑/停用 | ✅ | ❌ | ❌ |
| 教练排班 | 查看 | ✅ | ✅ | ❌ |
| 教练排班 | 创建/更新/复制 | ✅ | ❌ | ❌ |
| 签到管理 | 查看/补签/删除 | ✅ | ❌ | ✅ |
| 财务管理 | 收入记录 (查看/创建/编辑/删除) | ✅ | ❌ | ✅ (仅查看/创建) |
| 财务管理 | 支出记录 (全部操作) | ✅ | ❌ | ❌ |
| 财务管理 | 财务报表/导出 | ✅ | ❌ | ❌ |
| 设备管理 | 查看/创建/编辑/报废 | ✅ | ❌ | ✅ (仅查看) |
| 设备管理 | 维护记录 | ✅ | ❌ | ✅ (仅查看) |
| 数据报表 | 全部报表 | ✅ | ✅ (部分) | ❌ |
| 系统管理 | 用户管理/操作日志 | ✅ | ❌ | ❌ |

---

## 四、程序调用流程（时序图）

### 4.1 用户登录流程

```mermaid
sequenceDiagram
    participant U as 用户浏览器
    participant F as 前端 (Vue 3)
    participant A as Axios HTTP 客户端
    participant B as 后端 API (Express)
    participant M as 数据库 (MySQL)

    U->>F: 1. 用户输入用户名和密码，点击登录
    F->>F: 2. 表单验证 (用户名/密码格式)
    F->>A: 3. 调用登录 API (POST /api/v1/auth/login)
    A->>B: 4. 发送 HTTP 请求 (JSON Body)
    
    B->>B: 5. 参数验证 (express-validator)
    B->>M: 6. 查询用户表 (SELECT * FROM users WHERE username = ?)
    M-->>B: 7. 返回用户信息 (含密码哈希)
    
    B->>B: 8. 验证密码 (bcrypt.compare)
    B->>B: 9. 检查账号状态 (是否锁定)
    
    alt 密码正确且账号正常
        B->>B: 10. 生成 JWT Token (jsonwebtoken.sign)
        B->>B: 11. 更新最后登录时间 (UPDATE users SET last_login_at = NOW())
        B-->>A: 12. 返回成功响应 (Token + 用户信息)
        A-->>F: 13. 接收响应数据
        F->>F: 14. 存储 Token 到 Pinia + localStorage
        F->>F: 15. 路由跳转到仪表盘 (/dashboard)
        F-->>U: 16. 显示仪表盘页面
    else 密码错误
        B->>B: 17. 增加登录失败次数 (login_attempts +1)
        B->>B: 18. 检查是否达到锁定阈值 (5次)
        B-->>A: 19. 返回错误响应 (401 Unauthorized)
        A-->>F: 20. 显示错误提示 (用户名或密码错误)
        F-->>U: 21. 高亮错误输入框
    end
```

### 4.2 会员管理 CRUD 流程

```mermaid
sequenceDiagram
    participant U as 用户 (店长/前台)
    participant F as 前端 (Vue 3)
    participant A as Axios (拦截器自动加 Token)
    participant B as 后端 API (Express)
    participant S as MemberService (业务逻辑)
    participant M as 数据库 (MySQL)

    Note over U,M: === 查询会员列表 ===
    U->>F: 1. 进入会员管理页
    F->>F: 2. 组件挂载 (onMounted)
    F->>A: 3. 调用获取会员列表 API (GET /api/v1/members?page=1&pageSize=20)
    A->>A: 4. 请求拦截器自动添加 Authorization Header (Bearer Token)
    A->>B: 5. 发送 HTTP 请求
    
    B->>B: 6. 认证中间件验证 Token (JWT 有效性)
    B->>B: 7. 权限中间件检查角色权限 (owner/reception)
    B->>S: 8. 调用 Service 层获取会员列表
    S->>M: 9. 执行 SQL 查询 (SELECT * FROM members LEFT JOIN membership_types ... LIMIT 20 OFFSET 0)
    M-->>S: 10. 返回会员数据和总数
    S-->>B: 11. 返回分页数据 (list + pagination)
    B-->>A: 12. 返回成功响应 (200 OK)
    A-->>F: 13. 接收响应数据
    F->>F: 14. 更新 Pinia Store (memberStore.list)
    F-->>U: 15. 渲染会员表格

    Note over U,M: === 创建新会员 ===
    U->>F: 16. 点击"新增会员"按钮
    F-->>U: 17. 弹出新增会员表单对话框
    U->>F: 18. 填写会员信息，点击"保存"
    F->>F: 19. 表单验证 (姓名/手机号/会员卡类型必填)
    F->>A: 20. 调用创建会员 API (POST /api/v1/members, JSON Body)
    A->>B: 21. 发送 HTTP 请求 (带 Token)
    
    B->>B: 22. 认证+权限检查
    B->>S: 23. 调用 Service 层创建会员
    S->>S: 24. 业务验证 (手机号是否已存在)
    S->>M: 25. 插入会员记录 (INSERT INTO members ...)
    M-->>S: 26. 返回新会员 ID
    S-->>B: 27. 返回新会员数据
    B-->>A: 28. 返回成功响应 (201 Created)
    A-->>F: 29. 接收响应
    F->>F: 30. 刷新会员列表 (重新调用 GET /api/v1/members)
    F-->>U: 31. 关闭对话框，显示成功提示
```

### 4.3 课程安排流程

```mermaid
sequenceDiagram
    participant U as 用户 (店长/前台)
    participant F as 前端 (Vue 3)
    participant A as Axios
    participant B as 后端 API (Express)
    participant S as CourseService
    participant M as 数据库 (MySQL)

    Note over U,M: === 创建课程安排 (含冲突检测) ===
    U->>F: 1. 在日历视图点击时间段 或 列表视图点击"新增课程"
    F-->>U: 2. 弹出课程安排表单对话框
    U->>F: 3. 选择课程类型、日期、开始时间、结束时间、教练、教室
    F->>F: 4. 前端初步验证 (时间合理性)
    
    F->>A: 5. 调用创建课程 API (POST /api/v1/courses/schedules)
    Note right of F: Request Body: {courseTypeId, coachId, room, scheduleDate, startTime, endTime}
    
    A->>B: 6. 发送 HTTP 请求 (带 Token)
    B->>B: 7. 认证+权限检查
    B->>S: 8. 调用 Service 层创建课程安排
    
    S->>S: 9. 冲突检测逻辑
    S->>M: 10. 查询教练是否已有排课 (SELECT * FROM course_schedules WHERE coach_id = ? AND schedule_date = ? AND ((start_time <= ? AND end_time > ?) OR (start_time < ? AND end_time >= ?)))
    M-->>S: 11. 返回冲突课程列表
    
    alt 存在教练冲突
        S-->>B: 12. 返回错误 (409 Conflict: 教练在该时间段已有课程)
        B-->>A: 13. 返回错误响应 (409 Conflict)
        A-->>F: 14. 显示错误提示 (该教练在此时段已有课程)
        F-->>U: 15. 高亮冲突字段
    else 无冲突，继续检测教室冲突
        S->>M: 16. 查询教室是否被占用 (SELECT * FROM course_schedules WHERE room = ? AND schedule_date = ? AND ((start_time <= ? AND end_time > ?) OR (start_time < ? AND end_time >= ?)))
        M-->>S: 17. 返回冲突课程列表
        
        alt 存在教室冲突
            S-->>B: 18. 返回错误 (409 Conflict: 教室在该时间段已被占用)
            B-->>A: 19. 返回错误响应
            A-->>F: 20. 显示错误提示
        else 无冲突，创建课程
            S->>M: 21. 插入课程安排记录 (INSERT INTO course_schedules ...)
            M-->>S: 22. 返回新课程 ID
            S-->>B: 23. 返回新课程数据
            B-->>A: 24. 返回成功响应 (201 Created)
            A-->>F: 25. 接收响应
            F->>F: 26. 刷新课程日历/列表
            F-->>U: 27. 关闭对话框，显示成功提示
        end
    end
```

### 4.4 财务报表生成流程

```mermaid
sequenceDiagram
    participant U as 用户 (店长)
    participant F as 前端 (Vue 3 + ECharts)
    participant A as Axios
    participant B as 后端 API (Express)
    participant S as ReportService
    participant M as 数据库 (MySQL)
    participant E as Excel 导出模块 (exceljs)

    Note over U,E: === 查看财务报表 ===
    U->>F: 1. 进入财务管理页，切换到"财务报表" Tab
    F->>F: 2. 初始化日期范围选择器 (默认本月)
    U->>F: 3. 选择日期范围 (如 2025-01-01 ~ 2025-01-31)，点击"查询"
    F->>A: 4. 调用财务报表 API (GET /api/v1/finance/report?startDate=2025-01-01&endDate=2025-01-31)
    A->>B: 5. 发送 HTTP 请求 (带 Token)
    
    B->>B: 6. 认证+权限检查 (仅 owner 可访问)
    B->>S: 7. 调用 Service 层生成报表
    
    S->>M: 8. 查询收入汇总 (SELECT SUM(amount) as total_income FROM income_records WHERE date BETWEEN ? AND ?)
    M-->>S: 9. 返回总收入
    
    S->>M: 10. 查询支出汇总 (SELECT SUM(amount) as total_expense FROM expense_records WHERE date BETWEEN ? AND ?)
    M-->>S: 11. 返回总支出
    
    S->>M: 12. 查询每日收入支出明细 (SELECT date, SUM(CASE WHEN type='income' THEN amount ELSE 0 END) as income, SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) as expense FROM ... GROUP BY date)
    M-->>S: 13. 返回每日明细数据
    
    S->>S: 14. 计算净利润 (total_income - total_expense)
    S-->>B: 15. 返回报表数据 (totalIncome, totalExpense, netProfit, dailyDetails)
    B-->>A: 16. 返回成功响应 (200 OK)
    A-->>F: 17. 接收报表数据
    F->>F: 18. 更新图表数据 (ECharts 折线图: 每日收入支出趋势)
    F->>F: 19. 更新汇总卡片 (总收入/总支出/净利润)
    F->>F: 20. 更新明细表格 (按日明细)
    F-->>U: 21. 显示财务报表页面

    Note over U,E: === 导出财务报表 Excel ===
    U->>F: 22. 点击"导出 Excel"按钮
    F->>A: 23. 调用导出 API (GET /api/v1/finance/report/export?startDate=2025-01-01&endDate=2025-01-31)
    Note right of F: 注意：导出接口返回文件流，需要特殊处理
    
    A->>B: 24. 发送 HTTP 请求 (带 Token)
    B->>B: 25. 认证+权限检查
    B->>S: 26. 调用 Service 层导出报表
    S->>M: 27. 查询报表数据 (同步骤 8-13)
    M-->>S: 28. 返回数据
    
    S->>E: 29. 使用 exceljs 生成 Excel 文件 (Workbook -> Worksheet -> Rows)
    Note right of E: Excel 内容：<br/>- 汇总信息 (总收入/总支出/净利润)<br/>- 每日明细表格<br/>- 图表 (可选)
    
    E-->>S: 30. 返回 Excel 文件 Buffer
    S-->>B: 31. 返回文件流 (application/vnd.openxmlformats-officedocument.spreadsheetml.sheet)
    B-->>A: 32. 返回文件下载响应 (Content-Disposition: attachment; filename="financial_report_202501.xlsx")
    A-->>F: 33. 接收文件流，触发浏览器下载
    F-->>U: 34. 浏览器弹出文件下载对话框
```

---

## 五、任务列表（有序、含依赖关系、按实现顺序排列）

基于 PRD 中的功能需求和架构设计，将整个开发工作分解为以下具体实现任务。

### 任务分解原则

1. **依赖关系优先**: 基础架构和认证模块必须最先完成，其他模块依赖它们
2. **前后端并行**: 在 API 接口定义清晰后，前后端可以并行开发
3. **核心功能优先**: P0 功能优先于 P1/P2 功能
4. **增量交付**: 每个任务完成后都应该可以独立测试或演示

### 任务列表

| 任务 ID | 任务描述 | 依赖任务 | 预估工作量 (人天) | 负责角色 | 优先级 |
|---------|---------|---------|-----------------|---------|-------|
| **T01** | **项目初始化 + 基础架构搭建**<br/>- 前后端项目初始化 (Vue 3 + Vite, Node.js + Express)<br/>- 数据库初始化 (执行建表 SQL)<br/>- 配置开发环境 (.env, ESLint, Prettier)<br/>- 搭建基础目录结构<br/>- 配置 CORS、数据库连接 | 无 | 3 | 全栈 | P0 |
| **T02** | **认证与权限模块 (后端)**<br/>- 实现 JWT 认证中间件<br/>- 实现 RBAC 权限中间件<br/>- 实现登录/登出/刷新 Token API<br/>- 实现密码加密和验证 (bcrypt)<br/>- 实现登录失败锁定机制 | T01 | 2 | 后端 | P0 |
| **T03** | **认证与权限模块 (前端)**<br/>- 实现登录页面 (LoginView.vue)<br/>- 实现路由守卫 (router/guards.ts)<br/>- 实现 Axios 请求/响应拦截器<br/>- 实现 Pinia User Store (用户状态管理)<br/>- 实现权限指令 (v-permission) | T02 | 2 | 前端 | P0 |
| **T04** | **会员管理模块 (后端 API)**<br/>- 实现会员 CRUD API<br/>- 实现会员卡类型 CRUD API<br/>- 实现会员消费记录查询 API<br/>- 实现会员搜索/筛选/分页 | T02 | 3 | 后端 | P0 |
| **T05** | **会员管理模块 (前端页面)**<br/>- 实现会员列表页 (MemberList.vue)<br/>- 实现会员详情页 (MemberDetail.vue)<br/>- 实现会员新增/编辑表单 (MemberForm.vue)<br/>- 实现会员卡类型管理页 (MembershipTypeList.vue) | T03, T04 | 3 | 前端 | P0 |
| **T06** | **课程管理模块 (后端 API)**<br/>- 实现课程类型 CRUD API<br/>- 实现课程安排 CRUD API (含冲突检测)<br/>- 实现课程预约记录查询 API<br/>- 实现课程筛选/分页 | T02 | 3 | 后端 | P0 |
| **T07** | **课程管理模块 (前端页面)**<br/>- 实现课程类型管理页 (CourseTypeList.vue)<br/>- 实现课程安排页 (CourseSchedule.vue, 日历/列表视图)<br/>- 实现课程预约记录页 (CourseBookingList.vue) | T03, T06 | 4 | 前端 | P0 |
| **T08** | **员工/教练管理模块 (后端 API)**<br/>- 实现员工 CRUD API<br/>- 实现教练排班管理 API (含复制上周排班)<br/>- 实现员工角色分配 API | T02 | 2 | 后端 | P0 |
| **T09** | **员工/教练管理模块 (前端页面)**<br/>- 实现员工列表页 (StaffList.vue)<br/>- 实现员工新增/编辑表单 (StaffForm.vue)<br/>- 实现教练排班页 (CoachSchedule.vue) | T03, T08 | 3 | 前端 | P0 |
| **T10** | **签到/考勤管理模块 (后端 API)**<br/>- 实现签到记录列表 API<br/>- 实现手动补签 API<br/>- 实现签到统计 API (日/周/月维度) | T02 | 2 | 后端 | P0 |
| **T11** | **签到/考勤管理模块 (前端页面)**<br/>- 实现签到记录页 (CheckinList.vue)<br/>- 实现签到统计图表 | T03, T10 | 2 | 前端 | P0 |
| **T12** | **财务管理模块 (后端 API)**<br/>- 实现收入记录 CRUD API<br/>- 实现支出记录 CRUD API<br/>- 实现财务报表生成 API<br/>- 实现财务报表 Excel 导出 API | T02 | 3 | 后端 | P0 |
| **T13** | **财务管理模块 (前端页面)**<br/>- 实现收入记录页 (IncomeList.vue)<br/>- 实现支出记录页 (ExpenseList.vue)<br/>- 实现财务报表页 (FinancialReport.vue, 含导出功能) | T03, T12 | 3 | 前端 | P0 |
| **T14** | **设备管理模块 (后端 API)**<br/>- 实现设备信息 CRUD API<br/>- 实现设备维护记录 API | T02 | 2 | 后端 | P0 |
| **T15** | **设备管理模块 (前端页面)**<br/>- 实现设备列表页 (EquipmentList.vue)<br/>- 实现设备维护记录页 (EquipmentMaintenance.vue) | T03, T14 | 2 | 前端 | P0 |
| **T16** | **数据报表模块 (后端 API)**<br/>- 实现会员增长趋势 API<br/>- 实现收入统计 API<br/>- 实现课程热度分析 API<br/>- 实现签到率趋势 API<br/>- 实现仪表盘数据 API | T02 | 3 | 后端 | P1 |
| **T17** | **数据报表模块 (前端页面)**<br/>- 实现仪表盘页 (DashboardView.vue)<br/>- 实现数据报表页 (ReportView.vue, 含 ECharts 图表) | T03, T16 | 4 | 前端 | P1 |
| **T18** | **系统管理模块 (后端 API, P2)**<br/>- 实现用户管理 API (CRUD)<br/>- 实现操作日志审计 API | T02 | 2 | 后端 | P2 |
| **T19** | **系统管理模块 (前端页面, P2)**<br/>- 实现用户管理页 (UserManage.vue)<br/>- 实现操作日志页 (OperationLog.vue) | T03, T18 | 2 | 前端 | P2 |
| **T20** | **集成测试 + Bug 修复**<br/>- 前后端集成测试<br/>- 修复 Bug<br/>- 性能优化 (数据库索引、API 响应时间)<br/>- 安全加固 (SQL 注入、XSS 防护) | T05, T07, T09, T11, T13, T15, T17 | 5 | 全栈 | P0 |
| **T21** | **部署上线**<br/>- 配置生产环境 (环境变量、数据库连接)<br/>- 构建前端静态文件 (npm run build)<br/>- 部署后端服务 (PM2 或 Docker)<br/>- 配置 Nginx 反向代理<br/>- 配置 HTTPS<br/>- 编写部署文档 | T20 | 2 | 运维/全栈 | P0 |

### 任务依赖关系图 (Mermaid)

```mermaid
graph TD
    T01[T01: 项目初始化 + 基础架构搭建] --> T02[T02: 认证与权限模块 后端]
    T01 --> T04[T04: 会员管理模块 后端 API]
    T01 --> T06[T06: 课程管理模块 后端 API]
    T01 --> T08[T08: 员工管理模块 后端 API]
    T01 --> T10[T10: 签到管理模块 后端 API]
    T01 --> T12[T12: 财务管理模块 后端 API]
    T01 --> T14[T14: 设备管理模块 后端 API]
    T01 --> T16[T16: 数据报表模块 后端 API]
    T01 --> T18[T18: 系统管理模块 后端 API]
    
    T02 --> T03[T03: 认证与权限模块 前端]
    T02 --> T04
    T02 --> T06
    T02 --> T08
    T02 --> T10
    T02 --> T12
    T02 --> T14
    T02 --> T16
    T02 --> T18
    
    T03 --> T05[T05: 会员管理模块 前端页面]
    T03 --> T07[T07: 课程管理模块 前端页面]
    T03 --> T09[T09: 员工管理模块 前端页面]
    T03 --> T11[T11: 签到管理模块 前端页面]
    T03 --> T13[T13: 财务管理模块 前端页面]
    T03 --> T15[T15: 设备管理模块 前端页面]
    T03 --> T17[T17: 数据报表模块 前端页面]
    T03 --> T19[T19: 系统管理模块 前端页面]
    
    T04 --> T05
    T06 --> T07
    T08 --> T09
    T10 --> T11
    T12 --> T13
    T14 --> T15
    T16 --> T17
    T18 --> T19
    
    T05 --> T20[T20: 集成测试 + Bug 修复]
    T07 --> T20
    T09 --> T20
    T11 --> T20
    T13 --> T20
    T15 --> T20
    T17 --> T20
    T19 --> T20
    
    T20 --> T21[T21: 部署上线]
    
    style T01 fill:#ff6b6b
    style T20 fill:#ff6b6b
    style T21 fill:#ff6b6b
```

### 开发排期建议 (11 周)

| 周次 | 主要任务 | 交付物 |
|------|---------|--------|
| Week 1 | T01 + T02 + T03 | 项目基础架构 + 认证模块可用 |
| Week 2 | T04 + T05 | 会员管理模块可用 |
| Week 3 | T06 + T07 | 课程管理模块可用 |
| Week 4 | T08 + T09 | 员工/教练管理模块可用 |
| Week 5 | T10 + T11 | 签到/考勤管理模块可用 |
| Week 6 | T12 + T13 | 财务管理模块可用 |
| Week 7 | T14 + T15 | 设备管理模块可用 |
| Week 8 | T16 + T17 | 数据报表模块可用 |
| Week 9 | T18 + T19 (P2, 可选) | 系统管理模块可用 (P2) |
| Week 10 | T20 | 集成测试完成，Bug 修复 |
| Week 11 | T21 | 部署上线 |

---

## 六、依赖包列表

### 6.1 前端依赖包 (frontend/package.json)

```json
{
  "name": "fitquest-admin-frontend",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext .vue,.js,.jsx,.cjs,.mjs,.ts,.tsx,.cts,.mts --fix --ignore-path .gitignore"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "vue-router": "^4.5.0",
    "pinia": "^2.3.0",
    "axios": "^1.7.0",
    "element-plus": "^2.9.0",
    "@element-plus/icons-vue": "^2.3.0",
    "echarts": "^5.6.0",
    "dayjs": "^1.11.0",
    "vite-plugin-vue-devtools": "^7.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.2.0",
    "@vitejs/plugin-vue-jsx": "^4.1.0",
    "vite": "^6.0.0",
    "typescript": "^5.7.0",
    "vue-tsc": "^2.2.0",
    "eslint": "^9.0.0",
    "@eslint/js": "^9.0.0",
    "typescript-eslint": "^8.0.0",
    "eslint-plugin-vue": "^9.0.0",
    "eslint-plugin-prettier": "^5.0.0",
    "prettier": "^3.5.0",
    "unplugin-auto-import": "^0.18.0",
    "unplugin-vue-components": "^0.27.0",
    "sass": "^1.83.0",
    "@types/node": "^22.0.0"
  }
}
```

**关键依赖说明**:

| 包名 | 版本 | 用途 | 是否必需 |
|------|------|------|---------|
| vue | ^3.4.0 | 前端框架 | ✅ 必需 |
| vue-router | ^4.5.0 | 路由管理 | ✅ 必需 |
| pinia | ^2.3.0 | 状态管理 | ✅ 必需 |
| axios | ^1.7.0 | HTTP 客户端 | ✅ 必需 |
| element-plus | ^2.9.0 | UI 组件库 | ✅ 必需 |
| @element-plus/icons-vue | ^2.3.0 | Element Plus 图标 | ✅ 必需 |
| echarts | ^5.6.0 | 图表库 | ✅ 必需 (报表模块) |
| dayjs | ^1.11.0 | 日期处理库 | ✅ 必需 |
| vite | ^6.0.0 | 构建工具 | ✅ 必需 |
| typescript | ^5.7.0 | TypeScript 支持 | 推荐 |
| sass | ^1.83.0 | SCSS 预处理器 | 推荐 |

### 6.2 后端依赖包 (backend/package.json)

```json
{
  "name": "fitquest-admin-backend",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "nodemon --exec node --env-file=.env src/server.js",
    "start": "node --env-file=.env.production src/server.js",
    "lint": "eslint . --ext .js,.cjs,.mjs,.ts,.mts --fix --ignore-path .gitignore"
  },
  "dependencies": {
    "express": "^4.21.0",
    "cors": "^2.8.5",
    "dotenv": "^16.4.0",
    "sequelize": "^6.37.0",
    "mysql2": "^3.14.0",
    "jsonwebtoken": "^9.0.0",
    "bcrypt": "^5.1.0",
    "express-validator": "^7.2.0",
    "winston": "^3.17.0",
    "exceljs": "^4.4.0",
    "dayjs": "^1.11.0",
    "helmet": "^8.0.0",
    "express-rate-limit": "^7.5.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.0",
    "typescript": "^5.7.0",
    "@types/express": "^5.0.0",
    "@types/node": "^22.0.0",
    "@types/bcrypt": "^5.0.0",
    "@types/jsonwebtoken": "^9.0.0",
    "@types/cors": "^2.8.0",
    "eslint": "^9.0.0",
    "@eslint/js": "^9.0.0",
    "typescript-eslint": "^8.0.0",
    "prettier": "^3.5.0",
    "ts-node": "^10.9.0",
    "sequelize-cli": "^6.6.0"
  }
}
```

**关键依赖说明**:

| 包名 | 版本 | 用途 | 是否必需 |
|------|------|------|---------|
| express | ^4.21.0 | Web 框架 | ✅ 必需 |
| cors | ^2.8.5 | 跨域支持 | ✅ 必需 |
| dotenv | ^16.4.0 | 环境变量加载 | ✅ 必需 |
| sequelize | ^6.37.0 | ORM (对象关系映射) | ✅ 必需 |
| mysql2 | ^3.14.0 | MySQL 驱动 | ✅ 必需 |
| jsonwebtoken | ^9.0.0 | JWT 生成/验证 | ✅ 必需 |
| bcrypt | ^5.1.0 | 密码哈希 | ✅ 必需 |
| express-validator | ^7.2.0 | 请求参数验证 | ✅ 必需 |
| winston | ^3.17.0 | 日志库 | 推荐 |
| exceljs | ^4.4.0 | Excel 文件生成 | ✅ 必需 (导出功能) |
| dayjs | ^1.11.0 | 日期处理库 | ✅ 必需 |
| helmet | ^8.0.0 | 安全中间件 (HTTP 头) | 推荐 |
| express-rate-limit | ^7.5.0 | API 限流 (防暴力破解) | 推荐 |

---

## 七、共享知识（跨文件约定）

### 7.1 代码规范

#### 7.1.1 前端代码规范 (Vue 3 + TypeScript)

**文件命名**:
- Vue 组件文件: `PascalCase` (如 `MemberList.vue`, `CourseSchedule.vue`)
- TypeScript/JavaScript 文件: `camelCase` (如 `authService.ts`, `request.ts`)
- 样式文件: `kebab-case` (如 `main.scss`, `element-override.scss`)

**代码风格**:
- 使用 ESLint + Prettier 统一代码风格
- 缩进: 2 空格
- 引号: 单引号 (`'`)
- 分号: 使用分号 (`;`)
- 最大值行长度: 100 字符

**Vue 组件规范**:
- 使用 Composition API (`<script setup>`)
- 使用 TypeScript (`<script setup lang="ts">`)
- 组件名: `PascalCase` (如 `MemberList`)
- Props 定义: 使用 TypeScript 类型定义
- Emits 定义: 显式定义事件类型

**示例**:
```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Member } from '@/types/member'

interface Props {
  member: Member
  editable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  editable: false
})

const emit = defineEmits<{
  (e: 'edit', member: Member): void
  (e: 'delete', id: number): void
}>()

const isEditing = ref(false)

const handleEdit = () => {
  emit('edit', props.member)
}
</script>

<template>
  <div class="member-card">
    <!-- 模板内容 -->
  </div>
</template>

<style scoped lang="scss">
.member-card {
  // 样式
}
</style>
```

#### 7.1.2 后端代码规范 (Node.js + TypeScript)

**文件命名**:
- TypeScript 文件: `camelCase` (如 `authController.ts`, `memberService.ts`)
- 路由文件: `camelCase` (如 `authRoutes.ts`, `memberRoutes.ts`)

**代码风格**:
- 使用 ESLint + Prettier 统一代码风格
- 缩进: 2 空格
- 引号: 单引号 (`'`)
- 分号: 使用分号 (`;`)
- 最大值行长度: 100 字符

**模块规范**:
- 使用 ES Modules (`import/export`) 而非 CommonJS (`require/module.exports`)
- 在 `package.json` 中设置 `"type": "module"`
- 文件扩展名: `.ts` (TypeScript) 或 `.js` (编译后的 JavaScript)

**示例**:
```typescript
// src/controllers/authController.ts
import { Request, Response, NextFunction } from 'express'
import { AuthService } from '@/services/authService'
import { successResponse, errorResponse } from '@/utils/response'
import { logger } from '@/utils/logger'

export class AuthController {
  private authService: AuthService

  constructor() {
    this.authService = new AuthService()
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { username, password } = req.body
      const result = await this.authService.login(username, password)
      successResponse(res, '登录成功', result)
    } catch (error) {
      logger.error('Login failed', error)
      errorResponse(res, error)
    }
  }
}
```

### 7.2 命名约定

#### 7.2.1 数据库命名约定

**表名**:
- 使用复数形式 (`members`, `staff`, `course_schedules`)
- 使用下划线分隔单词 (`course_schedules`, `income_records`)
- 全部小写

**字段名**:
- 使用下划线分隔单词 (`member_id`, `created_at`, `login_attempts`)
- 主键统一命名为 `id` (INT UNSIGNED AUTO_INCREMENT)
- 外键统一命名为 `{table_singular}_id` (如 `member_id`, `coach_id`)
- 时间戳统一命名为 `created_at`, `updated_at`
- 软删除字段统一命名为 `deleted_at` (后续如果需要)

**索引命名**:
- 主键索引: `PRIMARY` (自动)
- 唯一索引: `uk_{column_name}` (如 `uk_phone`, `uk_username`)
- 普通索引: `idx_{column_name}` (如 `idx_status`, `idx_created_at`)
- 外键索引: `fk_{column_name}` (如 `fk_member_id`) - 可选,MySQL 会自动创建

#### 7.2.2 API 命名约定

**路径命名**:
- 使用复数资源名 (`/api/v1/members`, `/api/v1/courses`)
- 使用连字符分隔单词 (如果需要,如 `course-types` 或 `course_types`,推荐使用 `course-types`)
- 版本号放在路径中 (`/api/v1/...`)

**HTTP 方法语义**:
- `GET`: 查询资源 (无副作用)
- `POST`: 创建新资源
- `PUT`: 完整更新资源
- `PATCH`: 部分更新资源 (可选,本项目统一使用 `PUT`)
- `DELETE`: 删除资源

**查询参数命名**:
- 使用 camelCase (`pageSize`, `startDate`, `endDate`)
- 使用明确的意义 (`keyword` 而非 `q`, `status` 而非 `s`)

#### 7.2.3 前端命名约定

**Vue 组件命名**:
- 使用 `PascalCase` (`MemberList`, `CourseSchedule`)
- 页面组件加上 `View` 后缀 (`LoginView`, `DashboardView`, `MemberListView`)
- 业务组件不加后缀 (`MemberCard`, `CourseCalendar`)
- 通用组件放在 `components/common/` 下

**Pinia Store 命名**:
- 使用 camelCase + `Store` 后缀 (`userStore`, `memberStore`, `courseStore`)
- 文件名: `camelCase` (`user.ts`, `member.ts`, `course.ts`)

**API 接口文件命名**:
- 使用 camelCase (`auth.ts`, `member.ts`, `course.ts`)
- 每个模块一个文件

**TypeScript 类型文件命名**:
- 使用 camelCase (`auth.ts`, `member.ts`, `course.ts`)
- 类型名: `PascalCase` + `Type`/`Interface` 后缀 (如 `MemberType`, `CourseScheduleInterface`,推荐直接用 `Member`, `CourseSchedule`)

### 7.3 错误处理约定

#### 7.3.1 后端错误处理

**统一错误响应格式**:
```json
{
  "code": 400,
  "message": "Invalid parameters",
  "errors": [
    {
      "field": "phone",
      "message": "手机号格式不正确"
    }
  ]
}
```

**错误码定义** (`backend/src/constants/errors.ts`):
```typescript
export const ErrorCodes = {
  // 客户端错误 (4xx)
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  VALIDATION_ERROR: 422,

  // 服务器错误 (5xx)
  INTERNAL_SERVER_ERROR: 500,
  NOT_IMPLEMENTED: 501,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const
```

**错误处理中间件** (`backend/src/middleware/errorMiddleware.ts`):
```typescript
import { Request, Response, NextFunction } from 'express'
import { logger } from '@/utils/logger'

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  logger.error('Unhandled error', err)

  const statusCode = (err as any).statusCode || 500
  const message = err.message || 'Internal Server Error'

  res.status(statusCode).json({
    code: statusCode,
    message,
    errors: (err as any).errors || [],
  })
}
```

#### 7.3.2 前端错误处理

**API 请求错误处理** (`frontend/src/utils/request.ts`):
```typescript
import axios, { AxiosError } from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
})

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error: AxiosError) => {
    const userStore = useUserStore()

    if (error.response) {
      const { status, data } = error.response

      switch (status) {
        case 401:
          // Token 过期或无效，跳转登录页
          userStore.logout()
          router.push('/login')
          ElMessage.error('登录已过期，请重新登录')
          break
        case 403:
          ElMessage.error('没有权限访问此资源')
          break
        case 404:
          ElMessage.error('请求的资源不存在')
          break
        case 409:
          ElMessage.error(data.message || '操作冲突')
          break
        case 422:
          // 参数验证错误
          ElMessage.error(data.message || '参数验证失败')
          break
        case 500:
          ElMessage.error('服务器内部错误')
          break
        default:
          ElMessage.error(data.message || '请求失败')
      }
    } else if (error.request) {
      ElMessage.error('网络错误，请检查网络连接')
    } else {
      ElMessage.error('请求配置错误')
    }

    return Promise.reject(error)
  }
)

export default request
```

### 7.4 API 响应格式约定

#### 7.4.1 成功响应

**单个资源**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "id": 1,
    "name": "张三",
    "phone": "13800138001"
  }
}
```

**资源列表 (分页)**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      { "id": 1, "name": "张三", "phone": "13800138001" },
      { "id": 2, "name": "李四", "phone": "13800138002" }
    ],
    "pagination": {
    }
  }
}
```

**创建资源成功** (201 Created):
```json
{
  "code": 201,
  "message": "创建成功",
  "data": {
    "id": 1,
    "name": "张三",
    "phone": "13800138001"
  }
}
```

**删除资源成功** (200 OK 或 204 No Content):
```json
{
  "code": 200,
  "message": "删除成功",
  "data": null
}
```

**操作失败** (4xx/5xx):
```json
{
  "code": 400,
  "message": "参数验证失败",
  "errors": [
    {
      "field": "phone",
      "message": "手机号格式不正确"
    }
  ]
}
```

### 7.5 认证 Token 传递方式

#### 7.5.1 前端存储 Token

**存储位置**: `localStorage` (推荐) 或 `sessionStorage` (关闭浏览器后失效)

**Pinia Store 示例** (`frontend/src/stores/user.ts`):
```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi, logout as logoutApi } from '@/api/auth'
import type { LoginRequest, LoginResponse } from '@/types/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<LoginResponse['user'] | null>(
    JSON.parse(localStorage.getItem('userInfo') || 'null')
  )

  const isLoggedIn = computed(() => !!token.value)
  const userRole = computed(() => userInfo.value?.role || '')

  async function login(credentials: LoginRequest): Promise<void> {
    try {
      const response = await loginApi(credentials)
      token.value = response.data.token
      userInfo.value = response.data.user

      // 持久化到 localStorage
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('userInfo', JSON.stringify(response.data.user))
    } catch (error) {
      throw error
    }
  }

  function logout(): void {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    userRole,
    login,
    logout,
  }
})
```

#### 7.5.2 前端发送 Token (Axios 请求拦截器)

**请求拦截器示例** (`frontend/src/utils/request.ts`):
```typescript
import axios from 'axios'
import { useUserStore } from '@/stores/user'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
})

// 请求拦截器：自动附加 Token 到 Authorization Header
request.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

export default request
```

#### 7.5.3 后端验证 Token (JWT 认证中间件)

**认证中间件示例** (`backend/src/middleware/authMiddleware.ts`):
```typescript
import { Request, Response, NextFunction } from 'express'
import jwt, { JwtPayload } from 'jsonwebtoken'
import { AppError } from '@/utils/error'

// 扩展 Express Request 类型，添加 user 属性
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload & { id: number; username: string; role: string }
    }
  }
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // 1. 从 Authorization Header 提取 Token
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, '未提供认证令牌')
    }

    const token = authHeader.split(' ')[1]

    // 2. 验证 Token 有效性
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload & {
      id: number
      username: string
      role: string
    }

    // 3. 将用户信息附加到 req 对象
    req.user = decoded

    // 4. 继续下一个中间件/路由处理器
    next()
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      next(new AppError(401, '令牌已过期'))
    } else if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError(401, '令牌无效'))
    } else {
      next(error)
    }
  }
}
```

#### 7.5.4 Token 刷新机制 (可选，推荐)

**方案**: 使用 `access token` (短期，如 15 分钟) + `refresh token` (长期，如 7 天)

**刷新流程**:
1. 前端登录时获取 `accessToken` 和 `refreshToken`
2. `accessToken` 过期后，前端使用 `refreshToken` 调用 `/api/v1/auth/refresh` 获取新的 `accessToken`
3. 如果 `refreshToken` 也过期，用户需要重新登录

**后端刷新接口示例**:
```typescript
// backend/src/controllers/authController.ts
async refreshToken(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body

  try {
    // 验证 refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as any

    // 生成新的 access token
    const newAccessToken = jwt.sign(
      { id: decoded.id, username: decoded.username, role: decoded.role },
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    )

    successResponse(res, '刷新成功', { accessToken: newAccessToken })
  } catch (error) {
    errorResponse(res, 401, 'Refresh token 无效或已过期')
  }
}
```

---

## 八、待明确事项

### 8.1 技术栈选择确认

**问题**: 前端技术栈选择 Vue 3 + Element Plus 还是 React + Ant Design？

**当前建议**: Vue 3 + Element Plus (与现有 uni-app Vue3 一致，降低学习成本)

**待确认**: 与开发团队确认技术偏好和现有技能栈

### 8.2 现有数据库 Schema 确认

**问题**: 现有 `fitness_gamification` 数据库已有哪些表？字段结构如何？

**影响**: 需要了解现有表结构，避免字段冲突或重复建表；可能需要复用现有会员、课程等基础数据

**行动**: 需要后端开发人员提供现有数据库 ER 图或 Schema 导出

**待确认**: 现有数据库表结构文档

### 8.3 认证与权限细节确认

**问题**:
1. JWT Token 的有效期设置多久？(建议: Access Token 15 分钟, Refresh Token 7 天)
2. 刷新 Token 机制如何实现？(建议: 双 Token 机制)
3. 权限控制粒度：是简单的角色级别，还是需要更细的权限点控制？(建议: V1.0 先实现角色级别，V1.1 细化到权限点)

**影响**: 影响后端 API 设计和前端路由守卫逻辑

**待确认**: 与客户/技术团队确认认证和权限需求

### 8.4 部署环境确认

**问题**:
1. 管理后台部署在哪里？(云服务器/本地服务器)
2. 域名是什么？
3. 需要 HTTPS 吗？(建议: 必须 HTTPS)

**影响**: 影响部署方案和技术选型 (如 Nginx 配置、SSL 证书)

**待确认**: 与客户确认部署需求

### 8.5 与现有 FitQuest 系统的集成确认

**问题**:
1. 现有 FitQuest 系统是否有开放的 API 供管理后台调用？
2. 会员数据是否需要在管理后台和 FitQuest 小程序之间实时同步？
3. 游戏化数据 (积分、成就) 是否需要在管理后台展示？

**影响**: 影响数据模型设计和系统集成方案

**待确认**: 与现有系统开发团队确认集成方案

### 8.6 报表导出格式确认

**问题**:
1. 财务报表导出格式是 Excel 还是 PDF？(建议: Excel，方便二次编辑)
2. 数据报表图表导出是图片还是 PDF？(建议: 图片 PNG，方便插入文档)

**影响**: 影响后端文件生成逻辑和前端下载处理

**待确认**: 与客户确认导出格式偏好

### 8.7 多场馆支持确认

**问题**:
1. 这个管理后台是单场馆使用，还是支持连锁多场馆？
2. 如果是多场馆，是否需要超级管理员角色来管理多个场馆？

**影响**: 影响数据模型设计 (需要增加 `venues` 表和 `venue_id` 字段) 和权限体系

**待确认**: 与客户确认业务模式 (单场馆 vs 多场馆)

### 8.8 移动端需求确认

**问题**:
1. 店长是否需要在手机上查看关键指标？(如每日收入、签到人数)
2. 是否需要开发独立的移动端 App 或小程序？

**影响**: 如果有移动端需求，需要额外规划移动端开发 (React Native / Flutter / 微信小程序)

**待确认**: 与客户确认移动端需求优先级

### 8.9 数据备份与恢复策略

**问题**:
1. 数据库备份频率？(建议: 每日增量备份，每周全量备份)
2. 备份数据存储位置？(本地/云存储)
3. 数据恢复 RTO (恢复时间目标) 和 RPO (恢复点目标) 是多少？

**影响**: 影响运维方案和成本

**待确认**: 与客户确认数据备份需求

### 8.10 性能与并发要求

**问题**:
1. 预期最大并发用户数？(建议: 按场馆规模估算，单场馆 < 10 人)
2. 数据库查询性能要求？(建议: 95% 查询 < 500ms)
3. 是否需要引入缓存 (Redis)？(建议: V1.0 先不用，V1.1 考虑)

**影响**: 影响系统架构设计和技术选型

**待确认**: 与客户确认性能需求

---

## 九、附录 (Appendix)

### 9.1 开发环境配置

#### 9.1.1 前端开发环境 (.env.development)

```env
# 前端开发环境配置
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_APP_TITLE=FitQuest 店长管理后台
VITE_APP_VERSION=1.0.0
```

#### 9.1.2 后端开发环境 (.env)

```env
# 后端开发环境配置
NODE_ENV=development

# 服务器配置
PORT=3000
HOST=localhost

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=fitness_gamification
DB_USER=root
DB_PASSWORD=your_password

# JWT 配置
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_REFRESH_EXPIRES_IN=30d

# CORS 配置
CORS_ORIGIN=http://localhost:5173

# 日志配置
LOG_LEVEL=debug
LOG_DIR=./logs

# 文件上传配置
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
```

#### 9.1.3 后端生产环境 (.env.production)

```env
# 后端生产环境配置
NODE_ENV=production

# 服务器配置
PORT=3000
HOST=0.0.0.0

# 数据库配置 (生产环境使用云数据库或独立数据库服务器)
DB_HOST=your-production-db-host
DB_PORT=3306
DB_NAME=fitness_gamification
DB_USER=fitquest_user
DB_PASSWORD=strong-password-here

# JWT 配置 (生产环境必须使用强密钥)
JWT_SECRET=production-super-secret-jwt-key-do-not-commit
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=production-super-secret-refresh-key-do-not-commit
JWT_REFRESH_EXPIRES_IN=7d

# CORS 配置 (生产环境只允许指定域名)
CORS_ORIGIN=https://admin.fitquest.com

# 日志配置
LOG_LEVEL=info
LOG_DIR=./logs

# 文件上传配置
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
```

### 9.2 Git 分支管理策略

**分支模型**: Git Flow

- `main`: 生产环境分支 (保护分支，只允许合并)
- `develop`: 开发环境分支 (保护分支)
- `feature/*`: 功能分支 (从 `develop` 创建，合并回 `develop`)
- `release/*`: 发布分支 (从 `develop` 创建，合并到 `main` 和 `develop`)
- `hotfix/*`: 热修复分支 (从 `main` 创建，合并到 `main` 和 `develop`)

**命名示例**:
- `feature/member-management`
- `feature/course-scheduling`
- `release/v1.0.0`
- `hotfix/login-bug`

### 9.3 API 文档工具 (可选，推荐)

**工具**: Swagger/OpenAPI 3.0 + `swagger-jsdoc` + `swagger-ui-express`

**安装**:
```bash
npm install swagger-jsdoc swagger-ui-express @types/swagger-jsdoc @types/swagger-ui-express
```

**配置示例** (`backend/src/config/swagger.ts`):
```typescript
import swaggerJsdoc from 'swagger-jsdoc'

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'FitQuest Admin API',
      version: '1.0.0',
      description: 'FitQuest 店长管理后台 API 文档',
    },
    servers: [
      {
        url: 'http://localhost:3000/api/v1',
        description: '开发环境',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts'], // 扫描路由文件中的 JSDoc 注释
}

export const swaggerSpec = swaggerJsdoc(options)
```

**JSDoc 注释示例** (`backend/src/routes/memberRoutes.ts`):
```typescript
/**
 * @swagger
 * /api/v1/members:
 *   get:
 *     summary: 获取会员列表
 *     tags: [Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: 页码
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           default: 20
 *         description: 每页数量
 *     responses:
 *       200:
 *         description: 成功获取会员列表
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     list:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Member'
 */
router.get('/', authenticate, authorize(['owner', 'reception']), getMembers)
```

### 9.4 数据库迁移工具 (Sequelize CLI)

**安装**:
```bash
npm install sequelize-cli mysql2
```

**初始化**:
```bash
npx sequelize-cli init
```

**目录结构**:
```
backend/
├── config/
│   └── config.json          # 数据库连接配置
├── migrations/             # 迁移文件
├── models/                 # 模型文件 (已存在，可复用)
└── seeders/                # 种子数据
```

**执行迁移**:
```bash
# 执行所有未执行的迁移
npx sequelize-cli db:migrate

# 回滚最后一次迁移
npx sequelize-cli db:migrate:undo

# 回滚所有迁移
npx sequelize-cli db:migrate:undo:all
```

### 9.5 测试策略

#### 9.5.1 单元测试

**工具**: Jest + Vue Test Utils (前端), Jest + Supertest (后端)

**前端测试示例**:
```typescript
// frontend/src/components/__tests__/MemberList.spec.ts
import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import MemberList from '@/components/MemberList.vue'

describe('MemberList.vue', () => {
  it('renders member table', () => {
    const wrapper = mount(MemberList)
    expect(wrapper.find('.member-table').exists()).toBe(true)
  })
})
```

**后端测试示例**:
```typescript
// backend/tests/unit/authService.spec.ts
import { describe, it, expect, beforeAll, afterAll } from 'jest'
import { AuthService } from '@/services/authService'
import { User } from '@/models/user'

describe('AuthService', () => {
  it('should login with valid credentials', async () => {
    const authService = new AuthService()
    const result = await authService.login('admin', 'admin123')
    expect(result.user.username).toBe('admin')
  })
})
```

#### 9.5.2 集成测试

**工具**: Supertest (后端 API 测试)

**示例**:
```typescript
// backend/tests/integration/authRoutes.spec.ts
import request from 'supertest'
import express from 'express'
import authRoutes from '@/routes/authRoutes'

const app = express()
app.use(express.json())
app.use('/api/v1/auth', authRoutes)

describe('POST /api/v1/auth/login', () => {
  it('should return 200 and token with valid credentials', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'admin123' })

    expect(response.status).toBe(200)
    expect(response.body.data.token).toBeDefined()
  })

  it('should return 401 with invalid credentials', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'wrongpassword' })

    expect(response.status).toBe(401)
  })
})
```

### 9.6 部署方案

#### 9.6.1 前端部署 (静态文件)

**构建**:
```bash
cd frontend
npm run build
# 生成的静态文件在 dist/ 目录
```

**部署方式 1: Nginx 静态文件服务**:
```nginx
# /etc/nginx/sites-available/fitquest-admin
server {
    listen 80;
    server_name admin.fitquest.com;

    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name admin.fitquest.com;

    # SSL 证书配置
    ssl_certificate /etc/letsencrypt/live/admin.fitquest.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/admin.fitquest.com/privkey.pem;

    # 静态文件目录
    root /var/www/fitquest-admin/dist;
    index index.html;

    # SPA 路由配置 (所有路径都返回 index.html)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 缓存策略
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

**部署方式 2: CDN + 对象存储** (推荐):
- 将 `dist/` 目录上传到云对象存储 (如阿里云 OSS、腾讯云 COS)
- 配置 CDN 加速
- 更新 DNS 解析到 CDN 域名

#### 9.6.2 后端部署 (Node.js 服务)

**方式 1: PM2 进程管理器** (推荐):

**安装 PM2**:
```bash
npm install -g pm2
```

**启动服务**:
```bash
cd backend
pm2 start src/server.js --name fitquest-admin-api --env production
```

**PM2 配置文件** (`backend/ecosystem.config.js`):
```javascript
module.exports = {
  apps: [
    {
      name: 'fitquest-admin-api',
      script: 'src/server.js',
      instances: 2, // 根据 CPU 核心数调整
      exec_mode: 'cluster', // 集群模式 (利用多核 CPU)
      env: {
        NODE_ENV: 'development',
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
}
```

**方式 2: Docker 容器化** (可选，适合微服务架构):

**Dockerfile** (`backend/Dockerfile`):
```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "src/server.js"]
```

**Docker Compose** (`docker-compose.yml`):
```yaml
version: '3.8'

services:
  api:
    build: ./backend
    ports:
      - '3000:3000'
    env_file:
      - ./backend/.env.production
    depends_on:
      - db
    restart: unless-stopped

  db:
    image: mysql:8.0
    ports:
      - '3306:3306'
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
      MYSQL_DATABASE: fitness_gamification
    volumes:
      - mysql_data:/var/lib/mysql
    restart: unless-stopped

volumes:
  mysql_data:
```

#### 9.6.3 Nginx 反向代理配置

```nginx
# /etc/nginx/sites-available/fitquest-admin-api
server {
    listen 80;
    server_name api.fitquest.com;

    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.fitquest.com;

    # SSL 证书
    ssl_certificate /etc/letsencrypt/live/api.fitquest.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.fitquest.com/privkey.pem;

    # 反向代理到 Node.js 后端
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 9.7 监控与日志

#### 9.7.1 应用监控

**工具**: PM2 Monitoring (免费), New Relic (付费), Datadog (付费)

**PM2 Monitoring**:
```bash
# 查看进程状态
pm2 status

# 实时监控
pm2 monit

# 查看日志
pm2 logs fitquest-admin-api

# 重启服务
pm2 restart fitquest-admin-api
```

#### 9.7.2 日志管理

**工具**: Winston (已集成) + ELK Stack (Elasticsearch + Logstash + Kibana, 可选)

**Winston 配置示例** (`backend/src/utils/logger.ts`):
```typescript
import winston from 'winston'

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    // 控制台输出
    new winston.transports.Console({
      format: winston.format.simple(),
    }),
    // 错误日志文件
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
    }),
    // 综合日志文件
    new winston.transports.File({
      filename: 'logs/combined.log',
    }),
  ],
})

export { logger }
```

### 9.8 安全加固 Checklist

- [ ] 使用 HTTPS (强制 TLS 1.2+)
- [ ] 配置 CORS (只允许指定域名)
- [ ] 使用 Helmet.js 设置安全 HTTP 头
- [ ] 启用 Rate Limiting (防暴力破解)
- [ ] 密码存储使用 bcrypt (salt rounds ≥ 10)
- [ ] JWT Secret 使用强随机数 (≥ 256 bits)
- [ ] 输入验证 (express-validator)
- [ ] 输出编码 (防 XSS)
- [ ] SQL 注入防护 (使用 Sequelize ORM 参数化查询)
- [ ] CSRF 防护 (如果使用 Cookie 存储 Token)
- [ ] 敏感信息不记录在日志中
- [ ] 定期更新依赖包 (npm audit)
- [ ] 使用环境变量存储敏感配置 (不提交到 Git)

---

**文档结束**

---

## 审批记录

- [ ] 产品审批：___________ 日期：___________
- [ ] 技术审批：___________ 日期：___________
- [ ] 架构审批：___________ 日期：___________

---

## 变更日志

| 版本 | 日期 | 修改内容 | 修改人 |
|------|------|----------|--------|
| v1.0 | 2025-01-20 | 初始版本 | 高见远 |