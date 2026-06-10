# FitQuest 前端 E2E 测试快速指南

> 快速开始运行 FitQuest 前端 E2E (端到端) 自动化测试

## 🚀 5 分钟快速开始

### 步骤 1：安装依赖

```bash
cd frontend
npm install
npx playwright install
```

### 步骤 2：启动服务

**终端 1 - 启动后端**：
```bash
cd backend
npm run dev
```
确保后端运行在 `http://localhost:3001`

**终端 2 - 启动前端**：
```bash
cd frontend
npm run dev
```
确保前端运行在 `http://localhost:5173`

### 步骤 3：运行测试

**方式 A - 使用脚本（推荐）**：
```bash
# PowerShell
.\e2e-tests\run-tests.ps1

# 或 Windows 批处理
e2e-tests\run-tests.bat
```

**方式 B - 使用 npm 命令**：
```bash
# 运行所有测试
npm run test:e2e

# UI 模式（推荐用于调试）
npm run test:e2e:ui

# 查看报告
npm run test:e2e:report
```

## 📋 测试内容

| 测试文件 | 测试方法数 | 说明 |
|---------|-----------|------|
| `login.spec.ts` | 6 | 登录功能测试 |
| `dashboard.spec.ts` | 6 | 仪表盘功能测试 |
| `task.spec.ts` | 8 | 任务管理功能测试 |
| `staff.spec.ts` | 10 | 员工管理功能测试 |
| `member.spec.ts` | 10 | 会员管理功能测试 |
| `user-journey.spec.ts` | 3 | 用户完整流程测试 |

**总计**：6 个测试文件，43 个测试方法

## 🎯 常用命令

```bash
# 运行所有测试
npm run test:e2e

# 运行特定测试文件
npx playwright test login.spec.ts

# 运行包含关键词的测试
npx playwright test -g "登录"

# UI 模式（可视化运行）
npm run test:e2e:ui

# 调试模式
npm run test:e2e:debug

# 查看测试报告
npm run test:e2e:report

# 只运行失败的测试
npx playwright test --last-failed
```

## 🐛 调试技巧

### 1. UI 模式（推荐）
```bash
npm run test:e2e:ui
```
- 可视化查看每个测试步骤
- 点击步骤查看页面截图
- 重新运行单个测试

### 2. 调试模式
```bash
npm run test:e2e:debug
```
- Playwright Inspector 工具
- 逐步骤执行测试
- 查看变量和元素

### 3. 查看报告
```bash
npm run test:e2e:report
```
- HTML 格式报告
- 失败测试的截图和录像
- 追踪文件

## 📚 详细文档

- **[README.md](e2e-tests/README.md)** - 详细测试文档（测试覆盖、配置、调试技巧、最佳实践）
- **[DEMO.md](e2e-tests/DEMO.md)** - 测试运行演示（截图示例、视频示例、调试示例）
- **[PROJECT_SUMMARY.md](e2e-tests/PROJECT_SUMMARY.md)** - 项目总结（项目结构、测试统计、维护指南）

## ⚡ 常见问题

### Q1: 测试失败：超时
**原因**：前端或后端服务未启动

**解决**：
```bash
# 启动后端
cd backend && npm run dev

# 启动前端
cd frontend && npm run dev
```

### Q2: 测试失败：元素未找到
**原因**：页面加载太慢或选择器不正确

**解决**：
- 增加 `waitForSelector` 或 `waitForLoadState`
- 使用更稳定的选择器（如 `data-testid`）
- 检查页面是否正确渲染

### Q3: 如何只运行失败的测试？
```bash
npx playwright test --last-failed
```

### Q4: 如何生成测试代码？
```bash
npx playwright codegen http://localhost:5173
```

## 🎯 测试流程图

```
┌─────────────────┐
│  启动后端服务   │
│ (localhost:3001)│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  启动前端服务   │
│(localhost:5173) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   运行 E2E 测试  │
│  (Playwright)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   查看测试报告   │
│ (HTML Report)   │
└─────────────────┘
```

## 📊 测试报告示例

测试完成后，会自动生成 HTML 报告：

```bash
npm run test:e2e:report
```

报告包含：
- ✅ 通过的测试
- ❌ 失败的测试（带截图和录像）
- ⏭️ 跳过的测试
- 📈 测试耗时统计

## 🔗 相关链接

- [Playwright 官方文档](https://playwright.dev/)
- [Playwright GitHub](https://github.com/microsoft/playwright)
- [Playwright 视频教程](https://www.youtube.com/playlist?list=PLRvKvw42RcpwQGkRPECOxNfVR9nqDGHY)

## 💡 提示

1. **首次运行**：建议使用 UI 模式（`npm run test:e2e:ui`），可以可视化查看测试执行过程
2. **调试失败测试**：使用调试模式（`npm run test:e2e:debug`），可以逐步骤执行
3. **查看报告**：测试完成后，使用（`npm run test:e2e:report`）查看详细报告
4. **CI/CD 集成**：可以参考 `PROJECT_SUMMARY.md` 中的 CI/CD 配置示例

---

**祝你测试顺利！** 🎉

如有问题，请查看详细文档或联系项目维护者。
