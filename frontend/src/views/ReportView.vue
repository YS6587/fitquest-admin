<template>
  <div class="report-view-container">
    <h2>数据报表</h2>
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card shadow="hover" class="report-card" @click="goToReport('member-growth')">
          <div class="report-card-content">
            <el-icon :size="48" color="#409eff"><User /></el-icon>
            <h3>会员增长报表</h3>
            <p>查看会员增长趋势</p>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="report-card" @click="goToReport('income')">
          <div class="report-card-content">
            <el-icon :size="48" color="#67c23a"><Money /></el-icon>
            <h3>收入统计报表</h3>
            <p>查看收入统计数据</p>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="report-card" @click="goToReport('course-popularity')">
          <div class="report-card-content">
            <el-icon :size="48" color="#e6a23c"><Calendar /></el-icon>
            <h3>课程热度报表</h3>
            <p>查看课程预约热度</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="8">
        <el-card shadow="hover" class="report-card" @click="goToReport('checkin')">
          <div class="report-card-content">
            <el-icon :size="48" color="#f56c6c"><Check /></el-icon>
            <h3>签到报表</h3>
            <p>查看签到统计数据</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { User, Money, Calendar, Check } from '@element-plus/icons-vue';

const router = useRouter();

function goToReport(reportType: string) {
  // For now, just go to dashboard which shows all charts
  router.push('/dashboard');
}
</script>

<style scoped>
.report-view-container {
  padding: 20px;
}

.report-view-container h2 {
  margin-bottom: 20px;
}

.report-card {
  cursor: pointer;
  transition: transform 0.3s;
}

.report-card:hover {
  transform: translateY(-5px);
}

.report-card-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 20px;
}

.report-card-content h3 {
  margin: 16px 0 8px 0;
  color: #303133;
}

.report-card-content p {
  margin: 0;
  color: #909399;
  font-size: 14px;
}
</style>
