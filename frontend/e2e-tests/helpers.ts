/**
 * E2E 测试工具函数
 */

import { Page, expect } from '@playwright/test';

/**
 * 登录助手函数
 * @param page Playwright Page 对象
 * @param username 用户名（默认：admin）
 * @param password 密码（默认：admin123）
 */
export async function login(
  page: Page,
  username: string = 'admin',
  password: string = 'admin123'
): Promise<void> {
  // 访问登录页面
  await page.goto('/login');
  
  // 等待页面加载
  await page.waitForLoadState('networkidle');
  
  // 填写登录表单
  await page.fill('input[type="text"]', username);
  await page.fill('input[type="password"]', password);
  
  // 点击登录按钮
  await page.click('button[type="submit"]');
  
  // 等待登录成功，跳转到仪表盘
  await page.waitForURL('**/dashboard');
  
  // 验证登录成功
  await expect(page.locator('.el-message--success')).toContainText('登录成功');
}

/**
 * 登出助手函数
 * @param page Playwright Page 对象
 */
export async function logout(page: Page): Promise<void> {
  // 点击用户头像或用户名
  await page.click('.user-info');
  
  // 点击登出按钮
  await page.click('text=登出');
  
  // 等待跳转到登录页面
  await page.waitForURL('**/login');
}

/**
 * 等待 API 请求完成
 * @param page Playwright Page 对象
 * @param url API URL 模式
 */
export async function waitForAPI(page: Page, url: string): Promise<void> {
  await page.waitForResponse(resp => resp.url().includes(url) && resp.status() === 200);
}

/**
 * 截取当前页面截图
 * @param page Playwright Page 对象
 * @param name 截图名称
 */
export async function takeScreenshot(page: Page, name: string): Promise<void> {
  await page.screenshot({ path: `e2e-tests/screenshots/${name}.png`, fullPage: true });
}
