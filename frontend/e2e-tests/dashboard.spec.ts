/**
 * 仪表盘功能 E2E 测试
 */
import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('仪表盘功能测试', () => {
  test.beforeEach(async ({ page }) => {
    // 每个测试前先登录
    await login(page);
  });

  test('应该显示仪表盘页面', async ({ page }) => {
    // 验证仪表盘标题
    await expect(page.locator('.page-title')).toContainText('仪表盘');
    
    // 验证统计卡片存在
    await expect(page.locator('.stat-card')).toHaveCount(4);
    
    // 验证图表存在
    await expect(page.locator('.chart-container')).toBeVisible();
  });

  test('应该显示会员统计', async ({ page }) => {
    // 验证会员统计卡片
    await expect(page.locator('text=会员总数')).toBeVisible();
    await expect(page.locator('text=本月新增')).toBeVisible();
    await expect(page.locator('text=活跃会员')).toBeVisible();
    await expect(page.locator('text=即将到期')).toBeVisible();
  });

  test('应该显示财务统计', async ({ page }) => {
    // 验证财务统计卡片
    await expect(page.locator('text=本月收入')).toBeVisible();
    await expect(page.locator('text=本月支出')).toBeVisible();
    await expect(page.locator('text=本月利润')).toBeVisible();
  });

  test('应该显示签到统计', async ({ page }) => {
    // 验证签到统计
    await expect(page.locator('text=今日签到')).toBeVisible();
    await expect(page.locator('text=连续签到')).toBeVisible();
  });

  test('应该能切换日期范围', async ({ page }) => {
    // 点击日期选择器
    await page.click('.date-range-picker');
    
    // 选择本周
    await page.click('text=本周');
    
    // 验证数据已更新
    await page.waitForTimeout(1000); // 等待 API 请求完成
    
    // 验证页面没有错误
    await expect(page.locator('.el-message--error')).not.toBeVisible();
  });

  test('应该能导出报表', async ({ page }) => {
    // 点击导出按钮
    await page.click('button:has-text("导出")');
    
    // 验证导出对话框
    await expect(page.locator('.el-dialog')).toBeVisible();
    
    // 选择导出格式
    await page.click('text=Excel');
    
    // 点击确认导出
    await page.click('button:has-text("确认导出")');
    
    // 验证导出成功消息
    await expect(page.locator('.el-message--success')).toContainText('导出成功');
  });
});
