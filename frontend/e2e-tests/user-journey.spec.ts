/**
 * 用户完整操作流程 E2E 测试
 * 模拟真实用户从登录到完成一系列操作的完整流程
 */
import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('用户完整操作流程测试', () => {
  test('完整流程：登录 -> 查看仪表盘 -> 管理任务 -> 管理员工 -> 登出', async ({ page }) => {
    // 1. 登录
    await test.step('登录系统', async () => {
      await login(page);
      await expect(page).toHaveURL(/.*dashboard/);
      await expect(page.locator('.el-message--success')).toContainText('登录成功');
    });

    // 2. 查看仪表盘
    await test.step('查看仪表盘', async () => {
      await expect(page.locator('.page-title')).toContainText('仪表盘');
      await expect(page.locator('.stat-card')).toHaveCount(4);
      
      // 截图记录
      await page.screenshot({ path: 'e2e-tests/screenshots/dashboard.png', fullPage: true });
    });

    // 3. 导航到任务管理
    await test.step('导航到任务管理', async () => {
      await page.click('text=任务管理');
      await page.waitForURL('**/tasks');
      await expect(page.locator('.page-title')).toContainText('任务列表');
    });

    // 4. 创建新任务
    await test.step('创建新任务', async () => {
      await page.click('button:has-text("新增任务")');
      await page.waitForURL('**/tasks/create');
      
      // 填写任务表单
      await page.fill('input[placeholder="请输入任务名称"]', '完整流程测试任务');
      await page.fill('input[placeholder="请输入任务描述"]', '这是完整流程测试创建的任务');
      await page.fill('input[placeholder="请输入经验值"]', '200');
      await page.fill('input[placeholder="请输入能量币"]', '100');
      
      // 选择难度
      await page.click('input[placeholder="请选择难度"]');
      await page.click('text=困难');
      
      // 保存
      await page.click('button:has-text("保存")');
      await expect(page.locator('.el-message--success')).toContainText('创建成功');
      await page.waitForURL('**/tasks');
      
      // 截图记录
      await page.screenshot({ path: 'e2e-tests/screenshots/task-created.png', fullPage: true });
    });

    // 5. 导航到员工管理
    await test.step('导航到员工管理', async () => {
      await page.click('text=员工管理');
      await page.waitForURL('**/staff');
      await expect(page.locator('.page-title')).toContainText('员工列表');
    });

    // 6. 查看员工详情
    await test.step('查看员工详情', async () => {
      await page.click('text=查看');
      await page.waitForURL('**/staff/**');
      await expect(page.locator('.page-title')).toContainText('员工详情');
      
      // 截图记录
      await page.screenshot({ path: 'e2e-tests/screenshots/staff-detail.png', fullPage: true });
    });

    // 7. 返回仪表盘
    await test.step('返回仪表盘', async () => {
      await page.click('text=仪表盘');
      await page.waitForURL('**/dashboard');
      await expect(page.locator('.page-title')).toContainText('仪表盘');
    });

    // 8. 登出
    await test.step('登出系统', async () => {
      await page.click('.user-info');
      await page.click('text=登出');
      await page.waitForURL('**/login');
      await expect(page).toHaveURL(/.*login/);
      
      // 截图记录
      await page.screenshot({ path: 'e2e-tests/screenshots/logout.png', fullPage: true });
    });
  });

  test('完整流程：登录 -> 会员管理 -> 创建会员 -> 续费 -> 查看签到', async ({ page }) => {
    // 1. 登录
    await test.step('登录系统', async () => {
      await login(page);
      await expect(page).toHaveURL(/.*dashboard/);
    });

    // 2. 导航到会员管理
    await test.step('导航到会员管理', async () => {
      await page.click('text=会员管理');
      await page.waitForURL('**/members');
      await expect(page.locator('.page-title')).toContainText('会员列表');
    });

    // 3. 创建新会员
    await test.step('创建新会员', async () => {
      await page.click('button:has-text("新增会员")');
      await page.waitForURL('**/members/create');
      
      // 填写会员表单
      await page.fill('input[placeholder="请输入姓名"]', '完整流程测试会员');
      await page.fill('input[placeholder="请输入手机号"]', '13700137000');
      await page.fill('input[placeholder="请输入身份证号"]', '110101199001011234');
      
      // 选择性别
      await page.click('text=男');
      
      // 选择会员类型
      await page.click('input[placeholder="请选择会员类型"]');
      await page.click('text=年卡会员');
      
      // 保存
      await page.click('button:has-text("保存")');
      await expect(page.locator('.el-message--success')).toContainText('创建成功');
      await page.waitForURL('**/members');
      
      // 截图记录
      await page.screenshot({ path: 'e2e-tests/screenshots/member-created.png', fullPage: true });
    });

    // 4. 查看会员详情
    await test.step('查看会员详情', async () => {
      await page.click('text=查看');
      await page.waitForURL('**/members/**');
      await expect(page.locator('.page-title')).toContainText('会员详情');
    });

    // 5. 查看签到记录
    await test.step('查看签到记录', async () => {
      await page.click('text=签到记录');
      await expect(page.locator('.checkin-records')).toBeVisible();
      
      // 截图记录
      await page.screenshot({ path: 'e2e-tests/screenshots/checkin-records.png', fullPage: true });
    });

    // 6. 返回会员列表
    await test.step('返回会员列表', async () => {
      await page.click('text=会员列表');
      await page.waitForURL('**/members');
      await expect(page.locator('.page-title')).toContainText('会员列表');
    });

    // 7. 登出
    await test.step('登出系统', async () => {
      await page.click('.user-info');
      await page.click('text=登出');
      await page.waitForURL('**/login');
      await expect(page).toHaveURL(/.*login/);
    });
  });

  test('完整流程：登录 -> 数据报表 -> 导出数据', async ({ page }) => {
    // 1. 登录
    await test.step('登录系统', async () => {
      await login(page);
      await expect(page).toHaveURL(/.*dashboard/);
    });

    // 2. 导航到数据报表
    await test.step('导航到数据报表', async () => {
      await page.click('text=数据报表');
      await page.waitForURL('**/reports');
      await expect(page.locator('.page-title')).toContainText('数据报表');
    });

    // 3. 查看图表
    await test.step('查看图表', async () => {
      await expect(page.locator('.chart-container')).toBeVisible();
      
      // 截图记录
      await page.screenshot({ path: 'e2e-tests/screenshots/reports.png', fullPage: true });
    });

    // 4. 切换时间范围
    await test.step('切换时间范围', async () => {
      await page.click('.date-range-picker');
      await page.click('text=本月');
      await page.waitForTimeout(1000);
      
      // 验证数据已更新
      await expect(page.locator('.el-message--error')).not.toBeVisible();
    });

    // 5. 导出数据
    await test.step('导出数据', async () => {
      await page.click('button:has-text("导出")');
      await expect(page.locator('.el-dialog')).toBeVisible();
      await page.click('text=Excel');
      await page.click('button:has-text("确认导出")');
      await expect(page.locator('.el-message--success')).toContainText('导出成功');
    });

    // 6. 登出
    await test.step('登出系统', async () => {
      await page.click('.user-info');
      await page.click('text=登出');
      await page.waitForURL('**/login');
      await expect(page).toHaveURL(/.*login/);
    });
  });
});
