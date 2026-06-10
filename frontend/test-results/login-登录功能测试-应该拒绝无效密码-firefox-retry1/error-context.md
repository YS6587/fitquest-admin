# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: login.spec.ts >> 登录功能测试 >> 应该拒绝无效密码
- Location: e2e-tests\login.spec.ts:32:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('button[type="submit"]')

```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e6]:
    - heading "FitQuest 店长后台" [level=1] [ref=e7]
    - paragraph [ref=e8]: 健身房管理系统
  - generic [ref=e9]:
    - generic [ref=e13]:
      - img [ref=e16]
      - textbox "用户名" [ref=e18]: admin
    - generic [ref=e22]:
      - img [ref=e25]
      - textbox "密码" [active] [ref=e28]: wrongpassword
      - img [ref=e31] [cursor=pointer]
    - button "登录" [ref=e36] [cursor=pointer]:
      - generic [ref=e37]: 登录
  - paragraph [ref=e39]: "默认账号: admin / admin123"
```

# Test source

```ts
  1  | /**
  2  |  * 登录功能 E2E 测试
  3  |  */
  4  | import { test, expect } from '@playwright/test';
  5  | import { login, logout } from './helpers';
  6  | 
  7  | test.describe('登录功能测试', () => {
  8  |   test.beforeEach(async ({ page }) => {
  9  |     // 每个测试前访问登录页面
  10 |     await page.goto('/login');
  11 |     await page.waitForLoadState('networkidle');
  12 |   });
  13 | 
  14 |   test('应该成功登录有效用户', async ({ page }) => {
  15 |     // 填写登录表单
  16 |     await page.fill('input[type="text"]', 'admin');
  17 |     await page.fill('input[type="password"]', 'admin123');
  18 |     
  19 |     // 点击登录按钮
  20 |     await page.click('button[type="submit"]');
  21 |     
  22 |     // 等待跳转到仪表盘
  23 |     await page.waitForURL('**/dashboard');
  24 |     
  25 |     // 验证登录成功消息
  26 |     await expect(page.locator('.el-message--success')).toContainText('登录成功');
  27 |     
  28 |     // 验证 URL 正确
  29 |     await expect(page).toHaveURL(/.*dashboard/);
  30 |   });
  31 | 
  32 |   test('应该拒绝无效密码', async ({ page }) => {
  33 |     // 填写错误的登录信息
  34 |     await page.fill('input[type="text"]', 'admin');
  35 |     await page.fill('input[type="password"]', 'wrongpassword');
  36 |     
  37 |     // 点击登录按钮
> 38 |     await page.click('button[type="submit"]');
     |                ^ Error: page.click: Test timeout of 30000ms exceeded.
  39 |     
  40 |     // 验证错误消息
  41 |     await expect(page.locator('.el-message--error')).toContainText('用户名或密码错误');
  42 |     
  43 |     // 验证仍在登录页面
  44 |     await expect(page).toHaveURL(/.*login/);
  45 |   });
  46 | 
  47 |   test('应该拒绝空用户名', async ({ page }) => {
  48 |     // 只填写密码，不填写用户名
  49 |     await page.fill('input[type="password"]', 'admin123');
  50 |     
  51 |     // 点击登录按钮
  52 |     await page.click('button[type="submit"]');
  53 |     
  54 |     // 验证表单验证错误
  55 |     await expect(page.locator('.el-form-item__error')).toContainText('请输入用户名');
  56 |   });
  57 | 
  58 |   test('应该拒绝空密码', async ({ page }) => {
  59 |     // 只填写用户名，不填写密码
  60 |     await page.fill('input[type="text"]', 'admin');
  61 |     
  62 |     // 点击登录按钮
  63 |     await page.click('button[type="submit"]');
  64 |     
  65 |     // 验证表单验证错误
  66 |     await expect(page.locator('.el-form-item__error')).toContainText('请输入密码');
  67 |   });
  68 | 
  69 |   test('登录后应该能登出', async ({ page }) => {
  70 |     // 先登录
  71 |     await login(page);
  72 |     
  73 |     // 点击用户头像
  74 |     await page.click('.user-info');
  75 |     
  76 |     // 点击登出按钮
  77 |     await page.click('text=登出');
  78 |     
  79 |     // 等待跳转到登录页面
  80 |     await page.waitForURL('**/login');
  81 |     
  82 |     // 验证已登出
  83 |     await expect(page).toHaveURL(/.*login/);
  84 |   });
  85 | 
  86 |   test('未登录应该重定向到登录页面', async ({ page }) => {
  87 |     // 尝试直接访问受保护的页面
  88 |     await page.goto('/dashboard');
  89 |     
  90 |     // 应该被重定向到登录页面
  91 |     await page.waitForURL('**/login');
  92 |     
  93 |     // 验证 URL 正确
  94 |     await expect(page).toHaveURL(/.*login/);
  95 |   });
  96 | });
  97 | 
```