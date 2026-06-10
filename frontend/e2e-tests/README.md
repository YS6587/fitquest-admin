# E2E 测试套件

基于 Playwright 的前端 E2E (端到端) 自动化测试套件。

## 📋 测试覆盖范围

### 1. 登录功能测试 (`login.spec.ts`)
- ✅ 成功登录有效用户
- ✅ 拒绝无效密码
- ✅ 拒绝空用户名
- ✅ 拒绝空密码
- ✅ 登录后登出
- ✅ 未登录重定向到登录页面

### 2. 仪表盘功能测试 (`dashboard.spec.ts`)
- ✅ 显示仪表盘页面
- ✅ 显示会员统计
- ✅ 显示财务统计
- ✅ 显示签到统计
- ✅ 切换日期范围
- ✅ 导出报表

### 3. 任务管理功能测试 (`task.spec.ts`)
- ✅ 显示任务列表页面
- ✅ 搜索任务
- ✅ 重置搜索
- ✅ 创建新任务
- ✅ 查看任务详情
- ✅ 编辑任务
- ✅ 删除任务
- ✅ 分页浏览任务

### 4. 员工管理功能测试 (`staff.spec.ts`)
- ✅ 显示员工列表页面
- ✅ 搜索员工
- ✅ 按职位筛选
- ✅ 按状态筛选
- ✅ 重置搜索
- ✅ 创建新员工
- ✅ 查看员工详情
- ✅ 编辑员工
- ✅ 管理员工排班
- ✅ 删除员工

### 5. 会员管理功能测试 (`member.spec.ts`)
- ✅ 显示会员列表页面
- ✅ 搜索会员
- ✅ 按会员类型筛选
- ✅ 按会员状态筛选
- ✅ 创建新会员
- ✅ 查看会员详情
- ✅ 编辑会员
- ✅ 续费会员
- ✅ 查看会员签到记录
- ✅ 导出会员列表

### 6. 用户完整操作流程测试 (`user-journey.spec.ts`)
- ✅ 完整流程：登录 -> 查看仪表盘 -> 管理任务 -> 管理员工 -> 登出
- ✅ 完整流程：登录 -> 会员管理 -> 创建会员 -> 续费 -> 查看签到
- ✅ 完整流程：登录 -> 数据报表 -> 导出数据

## 🚀 快速开始

### 前置条件

1. **安装依赖**
   ```bash
   npm install
   ```

2. **安装 Playwright 浏览器**
   ```bash
   npx playwright install
   ```

3. **启动后端服务**
   ```bash
   # 在 backend 目录
   npm run dev
   ```
   确保后端服务运行在 `http://localhost:3001`

4. **启动前端开发服务器**
   ```bash
   npm run dev
   ```
   确保前端服务运行在 `http://localhost:5173`

### 运行测试

#### 1. 运行所有测试
```bash
npm run test:e2e
```

#### 2. 运行特定测试文件
```bash
# 运行登录测试
npx playwright test login.spec.ts

# 运行任务管理测试
npx playwright test task.spec.ts

# 运行用户流程测试
npx playwright test user-journey.spec.ts
```

#### 3. 运行特定测试用例
```bash
# 运行包含 "登录" 的测试
npx playwright test -g "登录"

# 运行包含 "创建" 的测试
npx playwright test -g "创建"
```

#### 4. 使用 UI 模式运行测试（推荐用于调试）
```bash
npm run test:e2e:ui
```
UI 模式提供：
- 🎯 可视化测试运行
- 📸 每个步骤的截图
- 🐛 轻松调试失败测试
- 🔄 测试历史记录

#### 5. 调试模式运行测试
```bash
npm run test:e2e:debug
```
调试模式会：
- 🔴 逐步骤执行测试
- 🛠️ 提供 Playwright Inspector 工具
- ⏸️ 在每个步骤前暂停

#### 6. 查看测试报告
```bash
npm run test:e2e:report
```
测试报告包含：
- 📊 测试结果统计
- 📸 失败测试的截图
- 🎥 失败测试的录像
- 📋 详细的测试步骤

## ⚙️ 配置说明

### Playwright 配置文件 (`playwright.config.ts`)

```typescript
export default defineConfig({
  testDir: './e2e-tests',  // 测试文件目录
  retries: 2,               // 失败重试次数
  timeout: 30000,           // 测试超时时间（毫秒）
  use: {
    baseURL: 'http://localhost:5173',  // 前端开发服务器地址
    video: 'on-first-retry',           // 失败时录制视频
    screenshot: 'only-on-failure',     // 失败时截图
    trace: 'on-first-retry',           // 失败时追踪
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: 'npm run dev',           // 启动前端开发服务器
    url: 'http://localhost:5173',     // 等待服务器启动
    reuseExistingServer: !process.env.CI,
  },
});
```

### 测试工具函数 (`helpers.ts`)

提供了常用的测试辅助函数：

```typescript
// 登录助手
await login(page, username, password);

// 登出助手
await logout(page);

// 等待 API 请求完成
await waitForAPI(page, '/api/v1/auth/login');

// 截取截图
await takeScreenshot(page, 'login-success');
```

## 📁 项目结构

```
frontend/
├── e2e-tests/              # E2E 测试目录
│   ├── README.md          # 本文档
│   ├── helpers.ts         # 测试工具函数
│   ├── login.spec.ts      # 登录功能测试
│   ├── dashboard.spec.ts  # 仪表盘功能测试
│   ├── task.spec.ts       # 任务管理功能测试
│   ├── staff.spec.ts      # 员工管理功能测试
│   ├── member.spec.ts     # 会员管理功能测试
│   ├── user-journey.spec.ts  # 用户完整流程测试
│   └── screenshots/       # 测试截图目录
│       ├── dashboard.png
│       ├── task-created.png
│       └── ...
├── playwright.config.ts    # Playwright 配置文件
└── package.json           # 项目配置文件
```

## 🐛 调试技巧

### 1. 使用 VS Code 调试

安装 Playwright VS Code 扩展：
- 打开 VS Code
- 搜索并安装 "Playwright Test for VS Code"
- 在测试文件中点击绿色的三角形运行按钮

### 2. 使用浏览器开发者工具

在调试模式下，可以：
1. 点击 Playwright Inspector 中的 "Open DevTools" 按钮
2. 在浏览器中检查元素、查看控制台日志
3. 使用 `page.pause()` 暂停测试执行

### 3. 查看测试追踪

测试失败时，Playwright 会自动生成追踪文件：
```bash
# 查看最新的追踪文件
npx playwright show-trace trace.zip
```

### 4. 增加超时时间

如果测试经常超时，可以增加超时时间：
```typescript
// 在测试文件中
test('慢速测试', async ({ page }) => {
  test.slow();  // 超时时间 x3
  // ...
});
```

或者在配置文件中全局设置：
```typescript
export default defineConfig({
  timeout: 60000,  // 60 秒
});
```

## 📊 测试报告

测试完成后，Playwright 会生成 HTML 报告：

```bash
# 查看报告
npm run test:e2e:report

# 或者手动打开
npx playwright show-report playwright-report/
```

报告包含：
- ✅ 通过的测试
- ❌ 失败的测试（带截图和录像）
- ⏭️ 跳过的测试
- 📈 测试耗时统计

## 🔧 常见问题

### 1. 测试失败：超时

**原因**：前端或后端服务未启动

**解决**：
```bash
# 启动后端
cd backend && npm run dev

# 启动前端
cd frontend && npm run dev
```

### 2. 测试失败：元素未找到

**原因**：页面加载太慢或选择器不正确

**解决**：
- 增加 `waitForSelector` 或 `waitForLoadState`
- 使用更稳定的选择器（如 `data-testid`）
- 检查页面是否正确渲染

### 3. 测试失败：断言错误

**原因**：测试数据或页面内容变化

**解决**：
- 更新测试数据
- 调整断言条件
- 使用更灵活的断言（如 `toContainText` 而不是 `toHaveText`）

### 4. 截图或录像缺失

**原因**：配置不正确

**解决**：检查 `playwright.config.ts` 中的 `screenshot` 和 `video` 配置

## 🎯 最佳实践

### 1. 使用数据属性（`data-testid`）

在组件中添加 `data-testid` 属性：
```vue
<button data-testid="submit-button">提交</button>
```

在测试中使用：
```typescript
await page.click('[data-testid="submit-button"]');
```

### 2. 使用 Page Object Model (POM)

对于复杂的页面，使用 POM 模式：
```typescript
// pages/LoginPage.ts
class LoginPage {
  async login(username: string, password: string) {
    await this.page.fill('[data-testid="username"]', username);
    await this.page.fill('[data-testid="password"]', password);
    await this.page.click('[data-testid="login-button"]');
  }
}
```

### 3. 使用测试夹具（Fixtures）

对于重复的测试设置，使用夹具：
```typescript
// fixtures.ts
import { test as base } from '@playwright/test';

const test = base.extend({
  authenticatedPage: async ({ page }, use) => {
    // 登录
    await login(page);
    // 使用已认证的页面
    await use(page);
  },
});
```

### 4. 并行运行测试

Playwright 默认并行运行测试：
```typescript
export default defineConfig({
  fullyParallel: true,  // 完全并行
  workers: 4,           // 使用 4 个 worker
});
```

## 📚 参考资料

- [Playwright 官方文档](https://playwright.dev/)
- [Playwright 测试最佳实践](https://playwright.dev/docs/best-practices)
- [Playwright VS Code 扩展](https://marketplace.visualstudio.com/items?itemName=ms-playwright.playwright)
- [Playwright 调试指南](https://playwright.dev/docs/debug)

## 🤝 贡献指南

如果你想添加新的测试：

1. 在 `e2e-tests/` 目录创建新的 `.spec.ts` 文件
2. 遵循现有的测试结构
3. 使用 `helpers.ts` 中的工具函数
4. 运行测试确保通过
5. 更新本文档的测试覆盖范围

## 📝 更新日志

- **2026-05-29**: 初始版本，包含登录、仪表盘、任务、员工、会员管理测试
- **2026-05-29**: 添加用户完整操作流程测试

---

**祝测试愉快！** 🎉
