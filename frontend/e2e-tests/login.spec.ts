/**
 * 登录功能 E2E 测试
 */
import { test, expect } from '@playwright/test';
import { login, logout } from './helpers';

test.describe('登录功能测试', () => {
  test.beforeEach(async ({ page }) => {
    // 每个测试前访问登录页面
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
  });

  test('应该成功登录有效用户', async ({ page }) => {
    // 填写登录表单
    await page.fill('input[type="text"]', 'admin');
    await page.fill('input[type="password"]', 'admin123');
    
    // 点击登录按钮
    await page.click('button[type="submit"]');
    
    // 等待跳转到仪表盘
    await page.waitForURL('**/dashboard');
    
    // 验证登录成功消息
    await expect(page.locator('.el-message--success')).toContainText('登录成功');
    
    // 验证 URL 正确
    await expect(page).toHaveURL(/.*dashboard/);
  });

  test('应该拒绝无效密码', async ({ page }) => {
    // 填写错误的登录信息
    await page.fill('input[type="text"]', 'admin');
    await page.fill('input[type="password"]', 'wrongpassword');
    
    // 点击登录按钮
    await page.click('button[type="submit"]');
    
    // 验证错误消息
    await expect(page.locator('.el-message--error')).toContainText('用户名或密码错误');
    
    // 验证仍在登录页面
    await expect(page).toHaveURL(/.*login/);
  });

  test('应该拒绝空用户名', async ({ page }) => {
    // 只填写密码，不填写用户名
    await page.fill('input[type="password"]', 'admin123');
    
    // 点击登录按钮
    await page.click('button[type="submit"]');
    
    // 验证表单验证错误
    await expect(page.locator('.el-form-item__error')).toContainText('请输入用户名');
  });

  test('应该拒绝空密码', async ({ page }) => {
    // 只填写用户名，不填写密码
    await page.fill('input[type="text"]', 'admin');
    
    // 点击登录按钮
    await page.click('button[type="submit"]');
    
    // 验证表单验证错误
    await expect(page.locator('.el-form-item__error')).toContainText('请输入密码');
  });

  test('登录后应该能登出', async ({ page }) => {
    // 先登录
    await login(page);
    
    // 点击用户头像
    await page.click('.user-info');
    
    // 点击登出按钮
    await page.click('text=登出');
    
    // 等待跳转到登录页面
    await page.waitForURL('**/login');
    
    // 验证已登出
    await expect(page).toHaveURL(/.*login/);
  });

  test('未登录应该重定向到登录页面', async ({ page }) => {
    // 尝试直接访问受保护的页面
    await page.goto('/dashboard');
    
    // 应该被重定向到登录页面
    await page.waitForURL('**/login');
    
    // 验证 URL 正确
    await expect(page).toHaveURL(/.*login/);
  });
});
