/**
 * 任务管理功能 E2E 测试
 */
import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('任务管理功能测试', () => {
  test.beforeEach(async ({ page }) => {
    // 每个测试前先登录
    await login(page);
  });

  test('应该显示任务列表页面', async ({ page }) => {
    // 导航到任务列表页面
    await page.click('text=任务管理');
    await page.waitForURL('**/tasks');
    
    // 验证页面标题
    await expect(page.locator('.page-title')).toContainText('任务列表');
    
    // 验证任务表格存在
    await expect(page.locator('.el-table')).toBeVisible();
    
    // 验证新增任务按钮存在
    await expect(page.locator('button:has-text("新增任务")')).toBeVisible();
  });

  test('应该能搜索任务', async ({ page }) => {
    // 导航到任务列表页面
    await page.click('text=任务管理');
    await page.waitForURL('**/tasks');
    
    // 在搜索框中输入关键词
    await page.fill('input[placeholder="任务名称/描述"]', '跑步');
    
    // 点击搜索按钮
    await page.click('button:has-text("搜索")');
    
    // 等待搜索结果加载
    await page.waitForTimeout(1000);
    
    // 验证搜索结果
    await expect(page.locator('.el-table__body')).toBeVisible();
  });

  test('应该能重置搜索', async ({ page }) => {
    // 导航到任务列表页面
    await page.click('text=任务管理');
    await page.waitForURL('**/tasks');
    
    // 在搜索框中输入关键词
    await page.fill('input[placeholder="任务名称/描述"]', '测试');
    
    // 点击重置按钮
    await page.click('button:has-text("重置")');
    
    // 验证搜索框已清空
    await expect(page.locator('input[placeholder="任务名称/描述"]')).toHaveValue('');
  });

  test('应该能创建新任务', async ({ page }) => {
    // 导航到任务列表页面
    await page.click('text=任务管理');
    await page.waitForURL('**/tasks');
    
    // 点击新增任务按钮
    await page.click('button:has-text("新增任务")');
    
    // 等待跳转到创建页面
    await page.waitForURL('**/tasks/create');
    
    // 填写任务表单
    await page.fill('input[placeholder="请输入任务名称"]', 'E2E 测试任务');
    await page.fill('input[placeholder="请输入任务描述"]', '这是通过 E2E 测试创建的任务');
    await page.fill('input[placeholder="请输入经验值"]', '100');
    await page.fill('input[placeholder="请输入能量币"]', '50');
    
    // 选择难度
    await page.click('input[placeholder="请选择难度"]');
    await page.click('text=中等');
    
    // 点击保存按钮
    await page.click('button:has-text("保存")');
    
    // 验证创建成功消息
    await expect(page.locator('.el-message--success')).toContainText('创建成功');
    
    // 验证跳转到任务列表
    await page.waitForURL('**/tasks');
  });

  test('应该能查看任务详情', async ({ page }) => {
    // 导航到任务列表页面
    await page.click('text=任务管理');
    await page.waitForURL('**/tasks');
    
    // 点击第一个任务的查看按钮
    await page.click('text=查看');
    
    // 等待跳转到详情页面
    await page.waitForURL('**/tasks/**');
    
    // 验证详情页面显示
    await expect(page.locator('.page-title')).toContainText('任务详情');
  });

  test('应该能编辑任务', async ({ page }) => {
    // 导航到任务列表页面
    await page.click('text=任务管理');
    await page.waitForURL('**/tasks');
    
    // 点击第一个任务的编辑按钮
    await page.click('text=编辑');
    
    // 等待跳转到编辑页面
    await page.waitForURL('**/tasks/**/edit');
    
    // 修改任务名称
    await page.fill('input[placeholder="请输入任务名称"]', '编辑后的任务名称');
    
    // 点击保存按钮
    await page.click('button:has-text("保存")');
    
    // 验证更新成功消息
    await expect(page.locator('.el-message--success')).toContainText('更新成功');
    
    // 验证跳转到任务列表
    await page.waitForURL('**/tasks');
  });

  test('应该能删除任务', async ({ page }) => {
    // 导航到任务列表页面
    await page.click('text=任务管理');
    await page.waitForURL('**/tasks');
    
    // 点击第一个任务的删除按钮
    await page.click('text=删除');
    
    // 确认删除对话框
    await page.click('button:has-text("确定")');
    
    // 验证删除成功消息
    await expect(page.locator('.el-message--success')).toContainText('删除成功');
  });

  test('应该能分页浏览任务', async ({ page }) => {
    // 导航到任务列表页面
    await page.click('text=任务管理');
    await page.waitForURL('**/tasks');
    
    // 点击下一页
    await page.click('.btn-next');
    
    // 等待页面加载
    await page.waitForTimeout(1000);
    
    // 验证页码已更新
    await expect(page.locator('.el-pagination__current')).toContainText('2');
  });
});
