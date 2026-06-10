# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: user-journey.spec.ts >> 用户完整操作流程测试 >> 完整流程：登录 -> 会员管理 -> 创建会员 -> 续费 -> 查看签到
- Location: e2e-tests\user-journey.spec.ts:93:3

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
      - textbox "密码" [active] [ref=e28]: admin123
      - img [ref=e31] [cursor=pointer]
    - button "登录" [ref=e36] [cursor=pointer]:
      - generic [ref=e37]: 登录
  - paragraph [ref=e39]: "默认账号: admin / admin123"
```

# Test source

```ts
  1  | /**
  2  |  * E2E 测试工具函数
  3  |  */
  4  | 
  5  | import { Page, expect } from '@playwright/test';
  6  | 
  7  | /**
  8  |  * 登录助手函数
  9  |  * @param page Playwright Page 对象
  10 |  * @param username 用户名（默认：admin）
  11 |  * @param password 密码（默认：admin123）
  12 |  */
  13 | export async function login(
  14 |   page: Page,
  15 |   username: string = 'admin',
  16 |   password: string = 'admin123'
  17 | ): Promise<void> {
  18 |   // 访问登录页面
  19 |   await page.goto('/login');
  20 |   
  21 |   // 等待页面加载
  22 |   await page.waitForLoadState('networkidle');
  23 |   
  24 |   // 填写登录表单
  25 |   await page.fill('input[type="text"]', username);
  26 |   await page.fill('input[type="password"]', password);
  27 |   
  28 |   // 点击登录按钮
> 29 |   await page.click('button[type="submit"]');
     |              ^ Error: page.click: Test timeout of 30000ms exceeded.
  30 |   
  31 |   // 等待登录成功，跳转到仪表盘
  32 |   await page.waitForURL('**/dashboard');
  33 |   
  34 |   // 验证登录成功
  35 |   await expect(page.locator('.el-message--success')).toContainText('登录成功');
  36 | }
  37 | 
  38 | /**
  39 |  * 登出助手函数
  40 |  * @param page Playwright Page 对象
  41 |  */
  42 | export async function logout(page: Page): Promise<void> {
  43 |   // 点击用户头像或用户名
  44 |   await page.click('.user-info');
  45 |   
  46 |   // 点击登出按钮
  47 |   await page.click('text=登出');
  48 |   
  49 |   // 等待跳转到登录页面
  50 |   await page.waitForURL('**/login');
  51 | }
  52 | 
  53 | /**
  54 |  * 等待 API 请求完成
  55 |  * @param page Playwright Page 对象
  56 |  * @param url API URL 模式
  57 |  */
  58 | export async function waitForAPI(page: Page, url: string): Promise<void> {
  59 |   await page.waitForResponse(resp => resp.url().includes(url) && resp.status() === 200);
  60 | }
  61 | 
  62 | /**
  63 |  * 截取当前页面截图
  64 |  * @param page Playwright Page 对象
  65 |  * @param name 截图名称
  66 |  */
  67 | export async function takeScreenshot(page: Page, name: string): Promise<void> {
  68 |   await page.screenshot({ path: `e2e-tests/screenshots/${name}.png`, fullPage: true });
  69 | }
  70 | 
```