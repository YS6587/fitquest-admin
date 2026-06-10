/**
 * 会员管理功能 E2E 测试
 */
import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('会员管理功能测试', () => {
  test.beforeEach(async ({ page }) => {
    // 每个测试前先登录
    await login(page);
  });

  test('应该显示会员列表页面', async ({ page }) => {
    // 导航到会员列表页面
    await page.click('text=会员管理');
    await page.waitForURL('**/members');
    
    // 验证页面标题
    await expect(page.locator('.page-title')).toContainText('会员列表');
    
    // 验证会员表格存在
    await expect(page.locator('.el-table')).toBeVisible();
    
    // 验证新增会员按钮存在
    await expect(page.locator('button:has-text("新增会员")')).toBeVisible();
  });

  test('应该能搜索会员', async ({ page }) => {
    // 导航到会员列表页面
    await page.click('text=会员管理');
    await page.waitForURL('**/members');
    
    // 在搜索框中输入关键词
    await page.fill('input[placeholder="搜索姓名/手机号"]', '李');
    
    // 点击搜索按钮
    await page.click('button:has-text("搜索")');
    
    // 等待搜索结果加载
    await page.waitForTimeout(1000);
    
    // 验证搜索结果
    await expect(page.locator('.el-table__body')).toBeVisible();
  });

  test('应该能按会员类型筛选', async ({ page }) => {
    // 导航到会员列表页面
    await page.click('text=会员管理');
    await page.waitForURL('**/members');
    
    // 选择会员类型筛选
    await page.click('input[placeholder="全部类型"]');
    await page.click('text=月卡会员');
    
    // 等待筛选结果加载
    await page.waitForTimeout(1000);
    
    // 验证筛选结果
    await expect(page.locator('.el-table__body')).toBeVisible();
  });

  test('应该能按会员状态筛选', async ({ page }) => {
    // 导航到会员列表页面
    await page.click('text=会员管理');
    await page.waitForURL('**/members');
    
    // 选择会员状态筛选
    await page.click('input[placeholder="全部状态"]');
    await page.click('text=活跃');
    
    // 等待筛选结果加载
    await page.waitForTimeout(1000);
    
    // 验证筛选结果
    await expect(page.locator('.el-table__body')).toBeVisible();
  });

  test('应该能创建新会员', async ({ page }) => {
    // 导航到会员列表页面
    await page.click('text=会员管理');
    await page.waitForURL('**/members');
    
    // 点击新增会员按钮
    await page.click('button:has-text("新增会员")');
    
    // 等待跳转到创建页面
    await page.waitForURL('**/members/create');
    
    // 填写会员表单
    await page.fill('input[placeholder="请输入姓名"]', 'E2E 测试会员');
    await page.fill('input[placeholder="请输入手机号"]', '13900139000');
    await page.fill('input[placeholder="请输入身份证号"]', '110101199001011234');
    
    // 选择性别
    await page.click('text=女');
    
    // 选择会员类型
    await page.click('input[placeholder="请选择会员类型"]');
    await page.click('text=月卡会员');
    
    // 选择会籍顾问
    await page.click('input[placeholder="请选择会籍顾问"]');
    await page.click('.el-select-dropdown__item >> nth=0');
    
    // 点击保存按钮
    await page.click('button:has-text("保存")');
    
    // 验证创建成功消息
    await expect(page.locator('.el-message--success')).toContainText('创建成功');
    
    // 验证跳转到会员列表
    await page.waitForURL('**/members');
  });

  test('应该能查看会员详情', async ({ page }) => {
    // 导航到会员列表页面
    await page.click('text=会员管理');
    await page.waitForURL('**/members');
    
    // 点击第一个会员的查看按钮
    await page.click('text=查看');
    
    // 等待跳转到详情页面
    await page.waitForURL('**/members/**');
    
    // 验证详情页面显示
    await expect(page.locator('.page-title')).toContainText('会员详情');
    
    // 验证会员信息显示
    await expect(page.locator('.member-info')).toBeVisible();
  });

  test('应该能编辑会员', async ({ page }) => {
    // 导航到会员列表页面
    await page.click('text=会员管理');
    await page.waitForURL('**/members');
    
    // 点击第一个会员的编辑按钮
    await page.click('text=编辑');
    
    // 等待跳转到编辑页面
    await page.waitForURL('**/members/**/edit');
    
    // 修改会员姓名
    await page.fill('input[placeholder="请输入姓名"]', '编辑后的会员姓名');
    
    // 点击保存按钮
    await page.click('button:has-text("保存")');
    
    // 验证更新成功消息
    await expect(page.locator('.el-message--success')).toContainText('更新成功');
    
    // 验证跳转到会员列表
    await page.waitForURL('**/members');
  });

  test('应该能续费会员', async ({ page }) => {
    // 导航到会员列表页面
    await page.click('text=会员管理');
    await page.waitForURL('**/members');
    
    // 点击第一个会员的查看按钮
    await page.click('text=查看');
    
    // 等待跳转到详情页面
    await page.waitForURL('**/members/**');
    
    // 点击续费按钮
    await page.click('button:has-text("续费")');
    
    // 等待续费对话框
    await expect(page.locator('.el-dialog')).toBeVisible();
    
    // 选择续费套餐
    await page.click('.renewal-package >> nth=0');
    
    // 点击确认续费
    await page.click('button:has-text("确认续费")');
    
    // 验证续费成功消息
    await expect(page.locator('.el-message--success')).toContainText('续费成功');
  });

  test('应该能查看会员签到记录', async ({ page }) => {
    // 导航到会员列表页面
    await page.click('text=会员管理');
    await page.waitForURL('**/members');
    
    // 点击第一个会员的查看按钮
    await page.click('text=查看');
    
    // 等待跳转到详情页面
    await page.waitForURL('**/members/**');
    
    // 点击签到记录标签
    await page.click('text=签到记录');
    
    // 验证签到记录显示
    await expect(page.locator('.checkin-records')).toBeVisible();
  });

  test('应该能导出会员列表', async ({ page }) => {
    // 导航到会员列表页面
    await page.click('text=会员管理');
    await page.waitForURL('**/members');
    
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
