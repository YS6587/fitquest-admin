#!/usr/bin/env node

/**
 * FitQuest API测试脚本
 * 用于测试已完成的功能：课程取消/改期、会员到期提醒、会员标签管理、员工排班复制上周
 */

const axios = require('axios');

const BASE_URL = 'http://127.0.0.1:4000/api/v1';
let authToken = '';

// 测试用户凭据（需要根据实际情况修改）
const TEST_USER = {
  username: 'admin',
  password: 'admin123'
};

async function login() {
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, TEST_USER);
    if (response.data.code === 200) {
      authToken = response.data.data.token;
      console.log('✅ 登录成功');
      return true;
    }
  } catch (error) {
    console.error('❌ 登录失败:', error.response?.data || error.message);
    return false;
  }
}

async function testCancelCourse() {
  console.log('\n--- 测试课程取消功能 ---');
  
  try {
    // 首先获取一个课程ID
    const coursesResponse = await axios.get(`${BASE_URL}/courses`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (coursesResponse.data.code === 200 && coursesResponse.data.data.items.length > 0) {
      const courseId = coursesResponse.data.data.items[0].id;
      
      // 测试取消课程
      const cancelResponse = await axios.post(
        `${BASE_URL}/courses/${courseId}/cancel`,
        { cancelReason: '测试取消' },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      
      if (cancelResponse.data.code === 200) {
        console.log('✅ 课程取消成功');
      } else {
        console.log('❌ 课程取消失败:', cancelResponse.data.message);
      }
    } else {
      console.log('⚠️  没有可用的课程数据进行测试');
    }
  } catch (error) {
    console.error('❌ 课程取消测试失败:', error.response?.data || error.message);
  }
}

async function testRescheduleCourse() {
  console.log('\n--- 测试课程改期功能 ---');
  
  try {
    // 首先获取一个课程ID
    const coursesResponse = await axios.get(`${BASE_URL}/courses`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (coursesResponse.data.code === 200 && coursesResponse.data.data.items.length > 0) {
      const courseId = coursesResponse.data.data.items[0].id;
      
      // 测试改期课程
      const newStartTime = new Date();
      newStartTime.setDate(newStartTime.getDate() + 1);
      newStartTime.setHours(10, 0, 0, 0);
      
      const newEndTime = new Date(newStartTime);
      newEndTime.setHours(11, 0, 0, 0);
      
      const rescheduleResponse = await axios.post(
        `${BASE_URL}/courses/${courseId}/reschedule`,
        {
          newStartTime: newStartTime.toISOString(),
          newEndTime: newEndTime.toISOString()
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      
      if (rescheduleResponse.data.code === 200) {
        console.log('✅ 课程改期成功');
      } else {
        console.log('❌ 课程改期失败:', rescheduleResponse.data.message);
      }
    } else {
      console.log('⚠️  没有可用的课程数据进行测试');
    }
  } catch (error) {
    console.error('❌ 课程改期测试失败:', error.response?.data || error.message);
  }
}

async function testExpiringMembers() {
  console.log('\n--- 测试会员到期提醒功能 ---');
  
  try {
    // 测试查询7天内到期会员
    const expiringResponse = await axios.get(
      `${BASE_URL}/members/expiring?days=7`,
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    if (expiringResponse.data.code === 200) {
      console.log(`✅ 查询到期会员成功，找到 ${expiringResponse.data.data.length} 个即将到期会员`);
      
      // 如果有到期会员，测试发送提醒
      if (expiringResponse.data.data.length > 0) {
        const memberIds = expiringResponse.data.data.slice(0, 3).map(m => m.id);
        
        const reminderResponse = await axios.post(
          `${BASE_URL}/members/send-reminder`,
          { memberIds },
          { headers: { Authorization: `Bearer ${authToken}` } }
        );
        
        if (reminderResponse.data.code === 200) {
          console.log(`✅ 发送提醒成功，发送了 ${reminderResponse.data.data.sentCount} 条提醒`);
        } else {
          console.log('❌ 发送提醒失败:', reminderResponse.data.message);
        }
      }
    } else {
      console.log('❌ 查询到期会员失败:', expiringResponse.data.message);
    }
  } catch (error) {
    console.error('❌ 会员到期提醒测试失败:', error.response?.data || error.message);
  }
}

async function testMemberTags() {
  console.log('\n--- 测试会员标签管理功能 ---');
  
  try {
    // 1. 测试获取标签列表
    const tagsResponse = await axios.get(`${BASE_URL}/member-tags`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (tagsResponse.data.code === 200) {
      console.log(`✅ 获取标签列表成功，找到 ${tagsResponse.data.data.items.length} 个标签`);
      
      // 2. 测试创建标签
      const createResponse = await axios.post(
        `${BASE_URL}/member-tags`,
        {
          name: '测试标签',
          color: '#FF0000',
          description: '这是一个测试标签'
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      
      if (createResponse.data.code === 200 || createResponse.data.code === 201) {
        console.log('✅ 创建标签成功');
        const tagId = createResponse.data.data.id;
        
        // 3. 测试更新标签
        const updateResponse = await axios.put(
          `${BASE_URL}/member-tags/${tagId}`,
          {
            name: '更新后的测试标签',
            color: '#00FF00'
          },
          { headers: { Authorization: `Bearer ${authToken}` } }
        );
        
        if (updateResponse.data.code === 200) {
          console.log('✅ 更新标签成功');
        } else {
          console.log('❌ 更新标签失败:', updateResponse.data.message);
        }
        
        // 4. 测试删除标签
        const deleteResponse = await axios.delete(
          `${BASE_URL}/member-tags/${tagId}`,
          { headers: { Authorization: `Bearer ${authToken}` } }
        );
        
        if (deleteResponse.data.code === 200) {
          console.log('✅ 删除标签成功');
        } else {
          console.log('❌ 删除标签失败:', deleteResponse.data.message);
        }
      } else {
        console.log('❌ 创建标签失败:', createResponse.data.message);
      }
    } else {
      console.log('❌ 获取标签列表失败:', tagsResponse.data.message);
    }
  } catch (error) {
    console.error('❌ 会员标签管理测试失败:', error.response?.data || error.message);
  }
}

async function testCopyLastWeekSchedule() {
  console.log('\n--- 测试员工排班复制上周功能 ---');
  
  try {
    // 首先获取一个员工ID
    const staffResponse = await axios.get(`${BASE_URL}/staff`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (staffResponse.data.code === 200 && staffResponse.data.data.items.length > 0) {
      const staffId = staffResponse.data.data.items[0].id;
      
      // 测试复制上周排班
      const copyResponse = await axios.post(
        `${BASE_URL}/staff/${staffId}/schedules/copy-last-week`,
        {},
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      
      if (copyResponse.data.code === 200) {
        console.log(`✅ 复制上周排班成功，复制了 ${copyResponse.data.data.length} 个排班记录`);
      } else {
        console.log('❌ 复制上周排班失败:', copyResponse.data.message);
      }
    } else {
      console.log('⚠️  没有可用的员工数据进行测试');
    }
  } catch (error) {
    console.error('❌ 员工排班复制上周测试失败:', error.response?.data || error.message);
  }
}

async function runTests() {
  console.log('开始API测试...\n');
  
  // 1. 登录
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.log('登录失败，测试终止');
    return;
  }
  
  // 2. 测试课程取消功能
  await testCancelCourse();
  
  // 3. 测试课程改期功能
  await testRescheduleCourse();
  
  // 4. 测试会员到期提醒功能
  await testExpiringMembers();
  
  // 5. 测试会员标签管理功能
  await testMemberTags();
  
  // 6. 测试员工排班复制上周功能
  await testCopyLastWeekSchedule();
  
  console.log('\n=== 测试完成 ===');
}

// 运行测试
runTests().catch(console.error);
