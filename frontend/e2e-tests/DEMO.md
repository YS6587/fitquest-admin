# E2E 测试运行演示

本文档展示如何运行 FitQuest 前端 E2E 测试套件。

## 🎬 快速演示

### 方式一：使用 PowerShell 脚本（推荐）

1. **打开 PowerShell**
   ```powershell
   cd c:\Users\Administrator\WorkBuddy\2026-05-11-task-18\frontend
   ```

2. **运行测试脚本**
   ```powershell
   .\e2e-tests\run-tests.ps1
   ```

3. **选择测试模式**
   ```
   请选择测试模式：
     1. 运行所有测试
     2. 运行登录测试
     3. 运行仪表盘测试
     4. 运行任务管理测试
     5. 运行员工管理测试
     6. 运行会员管理测试
     7. 运行用户流程测试
     8. UI 模式（推荐用于调试）
     9. 调试模式
     10. 查看测试报告
     0. 退出
   
   请输入选项 (0-10): 8
   ```

4. **查看测试结果**
   - 测试运行后，会自动生成 HTML 报告
   - 失败测试会包含截图和录像

### 方式二：使用批处理文件（Windows）

1. **双击运行**
   - 打开 `frontend\e2e-tests\run-tests.bat`
   - 或者命令行运行：
     ```cmd
     cd c:\Users\Administrator\WorkBuddy\2026-05-11-task-18\frontend
     e2e-tests\run-tests.bat
     ```

2. **选择测试模式**（同上）

### 方式三：直接使用 npm 命令

1. **运行所有测试**
   ```bash
   npm run test:e2e
   ```

2. **运行特定测试**
   ```bash
   # 运行登录测试
   npx playwright test login.spec.ts
   
   # 运行任务管理测试
   npx playwright test task.spec.ts
   ```

3. **UI 模式（推荐）**
   ```bash
   npm run test:e2e:ui
   ```

4. **调试模式**
   ```bash
   npm run test:e2e:debug
   ```

5. **查看报告**
   ```bash
   npm run test:e2e:report
   ```

## 📸 测试截图示例

### 1. 登录测试成功

![登录成功](screenshots/login-success.png)

- 测试步骤：
  1. 访问登录页面
  2. 填写用户名和密码
  3. 点击登录按钮
  4. 验证跳转到仪表盘
  5. 验证成功消息

### 2. 仪表盘显示

![仪表盘](screenshots/dashboard.png)

- 验证内容：
  - 统计卡片（会员总数、本月新增、活跃会员、即将到期）
  - 图表（会员增长趋势、收入统计）
  - 快捷操作按钮

### 3. 任务管理

![任务列表](screenshots/task-list.png)

- 验证内容：
  - 任务表格
  - 搜索和筛选功能
  - 新增/编辑/删除按钮

### 4. 员工管理

![员工列表](screenshots/staff-list.png)

- 验证内容：
  - 员工表格
  - 按职位/状态筛选
  - 排班管理

### 5. 会员管理

![会员列表](screenshots/member-list.png)

- 验证内容：
  - 会员表格
  - 续费功能
  - 签到记录

## 🎥 测试视频示例

测试失败时，Playwright 会自动录制视频：

1. **打开测试报告**
   ```bash
   npm run test:e2e:report
   ```

2. **查看失败测试**
   - 点击失败的测试
   - 查看错误详情
   - 播放测试视频

3. **分析失败原因**
   - 查看截图
   - 查看控制台日志
   - 查看网络请求

## 🐛 调试示例

### 示例 1：登录测试失败

**问题**：登录按钮点击后无反应

**调试步骤**：

1. **使用 UI 模式运行测试**
   ```bash
   npm run test:e2e:ui
   ```

2. **在 UI 模式中点击测试名称**
   - 查看每个步骤的截图
   - 点击步骤查看页面状态

3. **发现问题**：登录按钮被禁用

4. **查看页面 HTML**
   ```html
   <button disabled>登录</button>
   ```

5. **修复测试**：等待按钮启用
   ```typescript
   await page.waitForSelector('button[type="submit"]:not([disabled])');
   await page.click('button[type="submit"]');
   ```

### 示例 2：元素未找到

**问题**：`page.click('text=新增任务')` 失败

**调试步骤**：

1. **使用调试模式**
   ```bash
   npm run test:e2e:debug
   ```

2. **在 Playwright Inspector 中**
   - 点击 "Pause" 按钮暂停
   - 在浏览器中检查元素
   - 发现按钮文本是 "新 增 任 务"（有空格）

3. **修复选择器**
   ```typescript
   // 错误
   await page.click('text=新增任务');
   
   // 正确
   await page.click('button:has-text("新增")');
   ```

### 示例 3：超时错误

**问题**：`page.waitForURL('**/dashboard')` 超时

**调试步骤**：

1. **增加超时时间**
   ```typescript
   test('慢速测试', async ({ page }) => {
     test.slow(); // 超时时间 x3
     // ...
   });
   ```

2. **检查网络请求**
   - 打开浏览器开发者工具
   - 查看 Network 标签
   - 发现 API 请求返回 500 错误

3. **修复后端问题**
   - 检查后端日志
   - 发现数据库连接失败
   - 重启数据库服务

## 📊 测试报告示例

### HTML 报告截图

![测试报告](screenshots/test-report.png)

**报告内容**：

1. **概览页面**
   - 测试总数：30
   - 通过：28
   - 失败：2
   - 跳过：0
   - 耗时：5 分钟

2. **测试详情**
   - 每个测试的状态（通过/失败/跳过）
   - 点击测试查看详细步骤
   - 每个步骤的截图
   - 失败测试的错误信息

3. **失败测试**
   - 错误信息
   - 堆栈跟踪
   - 截图
   - 录像
   - 追踪文件

### 命令行报告示例

```bash
Running 30 tests using 4 workers

  ✓ login.spec.ts:5 - 应该成功登录有效用户 (2.5s)
  ✓ login.spec.ts:20 - 应该拒绝无效密码 (1.2s)
  ✓ login.spec.ts:35 - 应该拒绝空用户名 (0.8s)
  ✓ login.spec.ts:50 - 应该拒绝空密码 (0.9s)
  ✓ login.spec.ts:65 - 登录后应该能登出 (1.5s)
  ✓ login.spec.ts:80 - 未登录应该重定向到登录页面 (1.0s)
  ✓ dashboard.spec.ts:5 - 应该显示仪表盘页面 (3.2s)
  ✓ dashboard.spec.ts:20 - 应该显示会员统计 (2.1s)
  ✗ task.spec.ts:5 - 应该显示任务列表页面 (5.0s)
    Error: Timed out waiting for element "text=任务列表"
  ✓ staff.spec.ts:5 - 应该显示员工列表页面 (2.8s)
  ...

Failed tests:
  task.spec.ts:5 - 应该显示任务列表页面

2 failed
28 passed
```

## 🚀 高级用法

### 1. 并行运行测试

```bash
# 使用 4 个 worker 并行运行
npx playwright test --workers=4
```

### 2. 只运行失败的测试

```bash
# 运行上次失败的测试
npx playwright test --last-failed
```

### 3. 更新快照

```bash
# 更新截图快照
npx playwright test --update-snapshots
```

### 4. 生成测试代码

```bash
# 使用 Codegen 生成测试代码
npx playwright codegen http://localhost:5173
```

### 5. 在 CI/CD 中运行

```yaml
# .github/workflows/e2e-tests.yml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

## 📚 更多资源

- [Playwright 官方文档](https://playwright.dev/)
- [Playwright 视频教程](https://www.youtube.com/playlist?list=PLRvKvw42RcpwQGkRPECOxNfVR9nqDGHY)
- [Playwright 示例项目](https://github.com/microsoft/playwright-examples)
- [Playwright 社区](https://github.com/microsoft/playwright/discussions)

---

**祝你测试顺利！** 🎉
