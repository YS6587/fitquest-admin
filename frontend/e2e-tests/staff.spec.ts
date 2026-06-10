/**
 * 员工管理功能 E2E 测试
 */
import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('员工管理功能测试', () => {
  test.beforeEach(async ({ page }) => {
    // 每个测试前先登录
    await login(page);
  });

  test('应该显示员工列表页面', async ({ page }) => {
    // 导航到员工列表页面
    await page.click('text=员工管理');
    await page.waitForURL('**/staff');
    
    // 验证页面标题
    await expect(page.locator('.page-title')).toContainText('员工列表');
    
    // 验证员工表格存在
    await expect(page.locator('.el-table')).toBeVisible();
    
    // 验证新增员工按钮存在
    await expect(page.locator('button:has-text("新增员工")')).toBeVisible();
  });

  test('应该能搜索员工', async ({ page }) => {
    // 导航到员工列表页面
    await page.click('text=员工管理');
    await page.waitForURL('**/staff');
    
    // 在搜索框中输入关键词
    await page.fill('input[placeholder="搜索姓名/手机号"]', '张');
    
    // 点击搜索按钮
    await page.click('button:has-text("搜索")');
    
    // 等待搜索结果加载
    await page.waitForTimeout(1000);
    
    // 验证搜索结果
    await expect(page.locator('.el-table__body')).toBeVisible();
  });

  test('应该能按职位筛选', async ({ page }) => {
    // 导航到员工列表页面
    await page.click('text=员工管理');
    await page.waitForURL('**/staff');
    
    // 选择职位筛选
    await page.click('input[placeholder="全部"]');
    await page.click('text=教练');
    
    // 等待筛选结果加载
    await page.waitForTimeout(1000);
    
    // 验证筛选结果
    await expect(page.locator('.el-table__body')).toBeVisible();
  });

  test('应该能按状态筛选', async ({ page }) => {
    // 导航到员工列表页面
    await page.click('text=员工管理');
    await page.waitForURL('**/staff');
    
    // 选择状态筛选
    await page.click('input[placeholder="全部"] >> nth=1');
    await page.click('text=在职');
    
    // 等待筛选结果加载
    await page.waitForTimeout(1000);
    
    // 验证筛选结果
    await expect(page.locator('.el-table__body')).toBeVisible();
  });

  test('应该能重置搜索', async ({ page }) => {
    // 导航到员工列表页面
    await page.click('text=员工管理');
    await page.waitForURL('**/staff');
    
    // 在搜索框中输入关键词
    await page.fill('input[placeholder="搜索姓名/手机号"]', '测试');
    
    // 点击重置按钮
    await page.click('button:has-text("重置")');
    
    // 验证搜索框已清空
    await expect(page.locator('input[placeholder="搜索姓名/手机号"]')).toHaveValue('');
  });

  test('应该能创建新员工', async ({ page }) => {
    // 导航到员工列表页面
    await page.click('text=员工管理');
    await page.waitForURL('**/staff');
    
    // 点击新增员工按钮
    await page.click('button:has-text("新增员工")');
    
    // 等待跳转到创建页面
    await page.waitForURL('**/staff/create');
    
    // 填写员工表单
    await page.fill('input[placeholder="请输入姓名"]', 'E2E 测试员工');
    await page.fill('input[placeholder="请输入手机号"]', '13800138000');
    await page.fill('input[placeholder="请输入邮箱"]', 'test@fitquest.com');
    
    // 选择性别
    await page.click('text=男');
    
    // 选择职位
    await page.click('input[placeholder="请选择职位"]');
    await page.click('text=教练');
    
    // 选择入职日期
    await page.fill('input[placeholder="请选择入职日期"]', '2026-01-01');
    
    // 点击保存按钮
    await page.click('button:has-text("保存")');
    
    // 验证创建成功消息
    await expect(page.locator('.el-message--success')).toContainText('创建成功');
    
    // 验证跳转到员工列表
    await page.waitForURL('**/staff');
  });

  test('应该能查看员工详情', async ({ page }) => {
    // 导航到员工列表页面
    await page.click('text=员工管理');
    await page.waitForURL('**/staff');
    
    // 点击第一个员工的查看按钮
    await page.click('text=查看');
    
    // 等待跳转到详情页面
    await page.waitForURL('**/staff/**');
    
    // 验证详情页面显示
    await expect(page.locator('.page-title')).toContainText('员工详情');
  });

  test('应该能编辑员工', async ({ page }) => {
    // 导航到员工列表页面
    await page.click('text=员工管理');
    await page.waitForURL('**/staff');
    
    // 点击第一个员工的编辑按钮
    await page.click('text=编辑');
    
    // 等待跳转到编辑页面
    await page.waitForURL('**/staff/**/edit');
    
    // 修改员工姓名
    await page.fill('input[placeholder="请输入姓名"]', '编辑后的员工姓名');
    
    // 点击保存按钮
    await page.click('button:has-text("保存")');
    
    // 验证更新成功消息
    await expect(page.locator('.el-message--success')).toContainText('更新成功');
    
    // 验证跳转到员工列表
    await page.waitForURL('**/staff');
  });

  test('应该能管理员工排班', async ({ page }) => {
    // 导航到员工列表页面
    await page.click('text=员工管理');
    await page.waitForURL('**/staff');
    
    // 点击第一个员工的排班按钮
    await page.click('text=排班');
    
    // 等待跳转到排班页面
    await page.waitForURL('**/staff/**/schedules');
    
    // 验证排班页面显示
    await expect(page.locator('.page-title')).toContainText('排班管理');
  });

  test('应该能删除员工', async ({ page }) => {
    // 导航到员工列表页面
    await page.click('text=员工管理');
    await page.waitForURL('**/staff');
    
    // 点击第一个员工的删除按钮
    await page.click('text=删除');
    
    // 确认删除对话框
    await page.click('button:has-text("确定")');
    
    // 验证删除成功消息
    await expect(page.locator('.el-message--success')).toContainText('删除成功');
  });
});
