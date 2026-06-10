// tools/test-api.js
// 自动化 API 测试脚本
// 用于测试 2026-05-29 完成的 Bug 修复和功能开发

const axios = require('axios');
const assert = require('assert');

const BASE_URL = 'http://localhost:3001/api/v1';

// 测试用户凭据
const TEST_USER = {
  username: 'admin',
  password: 'admin123',
};

let authToken = '';

// 1. 登录测试
async function testLogin() {
  console.log('\n--- 测试 1: 登录 ---');
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, TEST_USER);
    assert(response.status === 200, '登录失败');
    assert(response.data.data.token, 'Token 不存在');
    authToken = response.data.data.token;
    console.log('✅ 登录成功');
    return true;
  } catch (error) {
    console.error('❌ 登录失败:', error.response?.data || error.message);
    return false;
  }
}

// 2. 测试获取个人信息
async function testGetProfile() {
  console.log('\n--- 测试 2: 获取个人信息 ---');
  try {
    const response = await axios.get(`${BASE_URL}/auth/profile`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert(response.status === 200, '获取个人信息失败');
    assert(response.data.data.id, '用户 ID 不存在');
    console.log('✅ 获取个人信息成功');
    return true;
  } catch (error) {
    console.error('❌ 获取个人信息失败:', error.response?.data || error.message);
    return false;
  }
}

// 3. 测试更新个人信息
async function testUpdateProfile() {
  console.log('\n--- 测试 3: 更新个人信息 ---');
  try {
    const response = await axios.put(
      `${BASE_URL}/auth/profile`,
      { email: 'test@example.com', phone: '13800138000' },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    assert(response.status === 200, '更新个人信息失败');
    console.log('✅ 更新个人信息成功');
    return true;
  } catch (error) {
    console.error('❌ 更新个人信息失败:', error.response?.data || error.message);
    return false;
  }
}

// 4. 测试修改密码
async function testChangePassword() {
  console.log('\n--- 测试 4: 修改密码 ---');
  try {
    const response = await axios.put(
      `${BASE_URL}/auth/change-password`,
      { oldPassword: 'admin123', newPassword: 'admin123' },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    assert(response.status === 200, '修改密码失败');
    console.log('✅ 修改密码成功');
    return true;
  } catch (error) {
    console.error('❌ 修改密码失败:', error.response?.data || error.message);
    return false;
  }
}

// 5. 测试获取任务列表
async function testGetTasks() {
  console.log('\n--- 测试 5: 获取任务列表 ---');
  try {
    const response = await axios.get(`${BASE_URL}/tasks`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert(response.status === 200, '获取任务列表失败');
    console.log('✅ 获取任务列表成功');
    return true;
  } catch (error) {
    console.error('❌ 获取任务列表失败:', error.response?.data || error.message);
    return false;
  }
}

// 6. 测试创建任务
async function testCreateTask() {
  console.log('\n--- 测试 6: 创建任务 ---');
  try {
    const response = await axios.post(
      `${BASE_URL}/tasks`,
      {
        name: '测试任务',
        desc: '这是一个测试任务',
        type: 'daily',
        category: 'general',
        difficulty: 2,
        xp: 10,
        coins: 5,
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    assert(response.status === 201, '创建任务失败');
    console.log('✅ 创建任务成功');
    return true;
  } catch (error) {
    console.error('❌ 创建任务失败:', error.response?.data || error.message);
    return false;
  }
}

// 7. 测试获取签到列表
async function testGetCheckins() {
  console.log('\n--- 测试 7: 获取签到列表 ---');
  try {
    const response = await axios.get(`${BASE_URL}/checkins`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert(response.status === 200, '获取签到列表失败');
    console.log('✅ 获取签到列表成功');
    return true;
  } catch (error) {
    console.error('❌ 获取签到列表失败:', error.response?.data || error.message);
    return false;
  }
}

// 8. 测试获取员工列表
async function testGetStaff() {
  console.log('\n--- 测试 8: 获取员工列表 ---');
  try {
    const response = await axios.get(`${BASE_URL}/staff`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert(response.status === 200, '获取员工列表失败');
    console.log('✅ 获取员工列表成功');
    return true;
  } catch (error) {
    console.error('❌ 获取员工列表失败:', error.response?.data || error.message);
    return false;
  }
}

// 主测试函数
async function runTests() {
  console.log('========================================');
  console.log('🧪 开始自动化 API 测试');
  console.log('========================================');

  const results = [];

  // 登录（必须成功，否则后续测试无法进行）
  const loginSuccess = await testLogin();
  if (!loginSuccess) {
    console.log('\n❌ 登录失败，测试终止');
    process.exit(1);
  }

  // 运行其他测试
  results.push(await testGetProfile());
  results.push(await testUpdateProfile());
  results.push(await testChangePassword());
  results.push(await testGetTasks());
  results.push(await testCreateTask());
  results.push(await testGetCheckins());
  results.push(await testGetStaff());

  // 输出测试报告
  console.log('\n========================================');
  console.log('📊 测试报告');
  console.log('========================================');
  console.log(`总测试数: ${results.length + 1}`);
  console.log(`成功: ${results.filter(r => r).length + 1}`);
  console.log(`失败: ${results.filter(r => !r).length}`);
  console.log('========================================');

  if (results.every(r => r)) {
    console.log('🎉 所有测试通过！');
    process.exit(0);
  } else {
    console.log('⚠️  部分测试失败，请检查错误信息');
    process.exit(1);
  }
}

// 运行测试
runTests().catch(error => {
  console.error('测试运行出错:', error);
  process.exit(1);
});
