# docs/database/ — 数据库文档

本目录存放 FitQuest 项目的数据库设计文档、SQL 初始化脚本和迁移指南。

---

## 📂 文件列表

### 核心 SQL 脚本

| 文件 | 说明 | 日期 |
|------|------|------|
| [FitQuest-MySQL表结构设计-2026-05-23.sql](./FitQuest-MySQL表结构设计-2026-05-23.sql) | **MySQL 建表主脚本** — 包含所有核心表的 CREATE TABLE 语句（users、members、tasks、achievements、products、purchases、teams、skills 等） | 2026-05-23 |
| [achievement_permissions.sql](./achievement_permissions.sql) | 成就模块权限相关 SQL（用户角色权限初始化） | 2026-05-27 |
| [insert_user_permissions.sql](./insert_user_permissions.sql) | 用户权限数据初始化 SQL | 2026-05-27 |

### 设计文档

| 文件 | 说明 | 日期 |
|------|------|------|
| [FitQuest-数据库迁移指南-2026-05-23.md](./FitQuest-数据库迁移指南-2026-05-23.md) | 从 JSON 文件存储迁移到 MySQL 的完整操作指南，包含迁移步骤、数据转换说明、常见问题 | 2026-05-23 |
| [FitQuest-任务设计文档-2026-05-23.md](./FitQuest-任务设计文档-2026-05-23.md) | 任务系统详细设计文档，包含 11 个任务的完整定义（入职仪式 2 个 + 日常仪式 5 个 + 成就仪式 4 个），含验证方式和奖励 | 2026-05-23 |

---

## 🔧 快速使用

### 初始化数据库（首次）

```bash
cd backend
mysql -u root -p < ../docs/database/FitQuest-MySQL表结构设计-2026-05-23.sql
```

### 插入权限数据

```bash
cd backend
mysql -u root -p fitness_gamification < ../docs/database/insert_user_permissions.sql
mysql -u root -p fitness_gamification < ../docs/database/achievement_permissions.sql
```

---

## 🔗 快速导航

- 回 [docs/ 总索引](../README.md)
- 后端代码：[`backend/src/`](../../backend/src/)
- 部署指南：[`DEPLOYMENT.md`](../../DEPLOYMENT.md)

---

*最后更新：2026-05-29*
