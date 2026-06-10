# FitQuest 前端 E2E 测试运行检查清单

> 在运行 E2E 测试之前，请按照此清单检查环境配置

## ✅ 环境检查清单

### 1. 系统要求

- [ ] **操作系统**：Windows 10/11、macOS 或 Linux
- [ ] **Node.js**：版本 18 或更高（推荐 20 LTS）
  ```bash
  node --version
  # 应该显示 v18.x.x 或更高
  ```
- [ ] **npm**：版本 8 或更高
  ```bash
  npm --version
  # 应该显示 8.x.x 或更高
  ```

### 2. 项目依赖

- [ ] **前端依赖已安装**
  ```bash
  cd frontend
  npm install
  ```
  检查 `node_modules` 目录是否存在

- [ ] **Playwright 已安装**
  ```bash
  npx playwright --version
  # 应该显示 Playwright 版本号
  ```

- [ ] **Playwright 浏览器已安装**
  ```bash
  npx playwright install
  ```
  应该显示 "Downloading Chromium x.xx.xxxx..." 等信息

### 3. 后端服务

- [ ] **后端代码已拉取**
  ```bash
  cd backend
  ls -la
  # 应该看到 package.json、src/ 等文件
  ```

- [ ] **后端依赖已安装**
  ```bash
  cd backend
  npm install
  ```

- [ ] **数据库已配置**
  - [ ] MySQL 数据库已启动
  - [ ] 数据库已创建（fitquest）
  - [ ] 环境变量已配置（.env 文件）
  - [ ] 数据库迁移已运行

- [ ] **后端服务已启动**
  ```bash
  cd backend
  npm run dev
  ```
  应该显示 "Server running on port 3001"

- [ ] **后端 API 可访问**
  ```bash
  curl http://localhost:3001/api/health
  # 或者浏览器访问 http://localhost:3001/api/health
  # 应该返回 {"status": "ok"}
  ```

### 4. 前端服务

- [ ] **前端依赖已安装**
  ```bash
  cd frontend
  npm install
  ```

- [ ] **前端服务已启动**
  ```bash
  cd frontend
  npm run dev
  ```
  应该显示 "Vite dev server running on http://localhost:5173"

- [ ] **前端页面可访问**
  - 浏览器访问 `http://localhost:5173`
  - 应该看到登录页面

- [ ] **前端代理已配置**
  - 检查 `vite.config.ts` 中的 proxy 配置
  - 应该代理 `/api` 到 `http://localhost:3001`

### 5. 测试环境

- [ ] **测试配置文件存在**
  ```bash
  ls frontend/playwright.config.ts
  # 应该存在
  ```

- [ ] **测试文件存在**
  ```bash
  ls frontend/e2e-tests/*.spec.ts
  # 应该看到 6 个 .spec.ts 文件
  ```

- [ ] **测试账号已创建**
  - 用户名：`admin`
  - 密码：`admin123`
  - 或者通过后端 API 创建测试账号

## 🧪 测试运行清单

### 方式一：使用脚本运行（推荐）

1. [ ] **打开 PowerShell 或命令提示符**
   ```bash
   cd c:\Users\Administrator\WorkBuddy\2026-05-11-task-18\frontend
   ```

2. [ ] **运行测试脚本**
   ```powershell
   # PowerShell
   .\e2e-tests\run-tests.ps1
   
   # 或者 Windows 批处理
   e2e-tests\run-tests.bat
   ```

3. [ ] **选择测试模式**
   - 输入 `1` 运行所有测试
   - 或输入 `8` 使用 UI 模式（推荐）

4. [ ] **等待测试完成**
   - 观察测试输出
   - 记录失败测试

5. [ ] **查看测试报告**
   ```bash
   npm run test:e2e:report
   ```

### 方式二：使用 npm 命令运行

1. [ ] **运行所有测试**
   ```bash
   cd frontend
   npm run test:e2e
   ```

2. [ ] **观察测试输出**
   - 应该看到测试运行进度
   - 记录失败测试

3. [ ] **查看测试报告**
   ```bash
   npm run test:e2e:report
   ```

### 方式三：使用 UI 模式运行（推荐用于调试）

1. [ ] **启动 UI 模式**
   ```bash
   cd frontend
   npm run test:e2e:ui
   ```

2. [ ] **在浏览器中查看测试**
   - 应该看到 Playwright UI Mode 界面
   - 点击测试名称运行单个测试

3. [ ] **调试失败测试**
   - 点击失败的测试
   - 查看每个步骤的截图
   - 点击步骤查看页面状态

## 🐛 常见问题排查清单

### 问题 1：Node.js 或 npm 未安装

**症状**：
```
'node' is not recognized as an internal or external command
```
或
```
'npm' is not recognized as an internal or external command
```

**解决方案**：
- [ ] 下载并安装 Node.js：https://nodejs.org/
- [ ] 重启命令行工具
- [ ] 验证安装：`node --version` 和 `npm --version`

### 问题 2：后端服务未启动

**症状**：
```
Error: connect ECONNREFUSED 127.0.0.1:3001
```

**解决方案**：
- [ ] 启动后端服务：`cd backend && npm run dev`
- [ ] 验证后端运行：`curl http://localhost:3001/api/health`

### 问题 3：前端服务未启动

**症状**：
```
Error: navigate to "http://localhost:5173/", but did not reach it
```

**解决方案**：
- [ ] 启动前端服务：`cd frontend && npm run dev`
- [ ] 验证前端运行：浏览器访问 `http://localhost:5173`

### 问题 4：Playwright 浏览器未安装

**症状**：
```
Executable doesn't exist at C:\Users\...\chromium-xxxx\chrome.exe
```

**解决方案**：
- [ ] 安装 Playwright 浏览器：`npx playwright install`

### 问题 5：测试超时

**症状**：
```
Timeout 30000ms exceeded while waiting for "waitForURL"
```

**解决方案**：
- [ ] 增加超时时间：修改 `playwright.config.ts` 中的 `timeout`
- [ ] 检查网络连接
- [ ] 检查后端 API 响应时间

### 问题 6：元素未找到

**症状**：
```
locator.click: Target closed
```
或
```
locator.fill: Timeout 5000ms exceeded
```

**解决方案**：
- [ ] 使用 UI 模式查看页面状态
- [ ] 检查选择器是否正确
- [ ] 增加等待时间：`page.waitForSelector()`

## 📊 测试成功标准

### 所有测试通过

- [ ] **登录测试**：6 个测试全部通过
- [ ] **仪表盘测试**：6 个测试全部通过
- [ ] **任务管理测试**：8 个测试全部通过
- [ ] **员工管理测试**：10 个测试全部通过
- [ ] **会员管理测试**：10 个测试全部通过
- [ ] **用户流程测试**：3 个测试全部通过

### 测试报告正常

- [ ] **HTML 报告生成**
  ```bash
  ls playwright-report/
  # 应该看到 index.html 等文件
  ```

- [ ] **报告可访问**
  ```bash
  npm run test:e2e:report
  # 应该自动打开浏览器显示报告
  ```

- [ ] **失败测试有截图和录像**
  - 在报告中点击失败测试
  - 应该看到截图和录像

## ✅ 验收标准

### 功能验收

- [ ] 所有 43 个测试能够运行
- [ ] 测试执行时间 < 10 分钟（串行）或 < 3 分钟（并行）
- [ ] 测试通过率 > 90%（允许少量不稳定测试）
- [ ] 失败测试有清晰的错误信息

### 文档验收

- [ ] 快速指南（`E2E_TEST_GUIDE.md`）完整且易懂
- [ ] 详细文档（`e2e-tests/README.md`）完整
- [ ] 演示文档（`e2e-tests/DEMO.md`）完整
- [ ] 项目总结（`e2e-tests/PROJECT_SUMMARY.md`）完整

### 代码验收

- [ ] 测试代码格式规范
- [ ] 测试代码有适当的注释
- [ ] 没有明显的代码错误
- [ ] 遵循 Playwright 最佳实践

## 📝 验收签字

- **验收人**：_______________
- **验收日期**：_______________
- **验收结果**：
  - [ ] 通过
  - [ ] 需要修改
  - [ ] 不通过

- **修改意见**：
  _____________________________________
  _____________________________________
  _____________________________________

---

**检查清单完成日期**：______________
**检查人**：______________________
