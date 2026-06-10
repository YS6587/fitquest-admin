<template>
  <div class="forbidden-container">
    <div class="forbidden-content">
      <div class="forbidden-icon">
        <el-icon :size="120" color="#F56C6C"><CircleCloseFilled /></el-icon>
      </div>

      <h1 class="forbidden-title">403</h1>
      <p class="forbidden-message">抱歉，您没有权限访问此页面</p>

      <div class="forbidden-actions">
        <el-button type="primary" @click="goBack">返回上一页</el-button>
        <el-button @click="goHome">返回首页</el-button>
      </div>

      <div class="forbidden-info">
        <p>如需访问此页面，请联系管理员开通相应权限</p>
        <p class="forbidden-contact">联系人：店长</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { CircleCloseFilled } from '@element-plus/icons-vue';

const router = useRouter();

function goBack() {
  router.back();
}

function goHome() {
  router.push('/dashboard');
}
</script>

<style scoped>
.forbidden-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f0f2f5;
}

.forbidden-content {
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.forbidden-icon {
  margin-bottom: 20px;
}

.forbidden-title {
  font-size: 72px;
  font-weight: bold;
  color: #F56C6C;
  margin: 0 0 10px 0;
}

.forbidden-message {
  font-size: 20px;
  color: #606266;
  margin: 0 0 30px 0;
}

.forbidden-actions {
  margin-bottom: 30px;
}

.forbidden-actions .el-button {
  margin: 0 10px;
}

.forbidden-info {
  padding-top: 20px;
  border-top: 1px solid #e6e6e6;
}

.forbidden-info p {
  font-size: 14px;
  color: #909399;
  margin: 5px 0;
}

.forbidden-contact {
  font-weight: 500;
  color: #606266;
}
</style>
