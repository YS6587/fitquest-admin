<template>
  <div class="monitor-container">
    <PageHelp
      title="📡 运营监控"
      description="实时监控小程序端员工活动数据，包括用户统计、任务完成情况、邀约动态。仅店长角色可访问。"
      :tips="['数据每30秒自动刷新一次，活动日志展示最近20条动态']"
    />
    <div class="page-header">
      <h2>监督面板</h2>
      <span class="subtitle">实时数据监控</span>
    </div>

    <!-- 概览卡片 -->
    <el-row :gutter="20" class="overview-cards">
      <el-col :span="6" v-for="item in overviewItems" :key="item.label">
        <el-card shadow="hover" class="overview-card">
          <div class="card-content">
            <div class="card-icon" :style="{backgroundColor: item.bgColor}">
              <el-icon :size="32" :color="item.color"><component :is="item.icon" /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-value">{{ item.value }}</div>
              <div class="card-label">{{ item.label }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 趋势图表 -->
    <el-row :gutter="20" class="trend-charts">
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>新增用户趋势（近7天）</span>
          </template>
          <div ref="usersChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>完成任务趋势（近7天）</span>
          </template>
          <div ref="tasksChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>邀约趋势（近7天）</span>
          </template>
          <div ref="invitationsChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 实时活动日志 -->
    <el-row class="activity-log">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <span>实时活动日志</span>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="(activity, index) in activities"
              :key="index"
              :timestamp="formatTime(activity.time)"
              placement="top"
            >
              <div class="activity-content">
                <el-tag :type="getActivityType(activity.type)">{{ getActivityLabel(activity.type) }}</el-tag>
                <span class="activity-user">{{ activity.user }}</span>
                <span class="activity-details">{{ activity.details }}</span>
              </div>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import {
  User,
  Checked,
  Bell,
  Team,
  Document,
  Present
} from '@element-plus/icons-vue';
import * as monitorApi from '../../api/monitor';
import * as echarts from 'echarts';

const overviewItems = ref([
  { label: '总用户数', value: 0, icon: 'User', color: '#409EFF', bgColor: '#ECF5FF' },
  { label: '今日活跃用户', value: 0, icon: 'Checked', color: '#67C23A', bgColor: '#F0F9EB' },
  { label: '今日完成任务', value: 0, icon: 'Bell', color: '#E6A23C', bgColor: '#FDF6EC' },
  { label: '待处理邀约', value: 0, icon: 'Present', color: '#F56C8C', bgColor: '#FEF0F0' }
]);

const activities = ref([]);
const usersChartRef = ref<HTMLElement>();
const tasksChartRef = ref<HTMLElement>();
const invitationsChartRef = ref<HTMLElement>();

let usersChart: echarts.ECharts | null = null;
let tasksChart: echarts.ECharts | null = null;
let invitationsChart: echarts.ECharts | null = null;

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const getActivityType = (type: string) => {
  const typeMap: Record<string, string> = {
    'task_completed': 'success',
    'achievement_unlocked': 'warning',
    'invitation_created': 'info'
  };
  return typeMap[type] || 'info';
};

const getActivityLabel = (type: string) => {
  const labelMap: Record<string, string> = {
    'task_completed': '完成任务',
    'achievement_unlocked': '解锁成就',
    'invitation_created': '发起邀约'
  };
  return labelMap[type] || type;
};

const loadMonitorData = async () => {
  try {
    const res = await monitorApi.getMonitorStats();
    if (res.success) {
      const { overview, trends } = res.data;
      overviewItems.value[0].value = overview.totalUsers;
      overviewItems.value[1].value = overview.todayActiveUsers;
      overviewItems.value[2].value = overview.todayCompletedTasks;
      overviewItems.value[3].value = overview.pendingInvitations;

      // 渲染图表
      await nextTick();
      renderCharts(trends);
    }
  } catch (error: any) {
    ElMessage.error(error.message || '加载监督数据失败');
  }
};

const loadActivityLog = async () => {
  try {
    const res = await monitorApi.getActivityLog(20);
    if (res.success) {
      activities.value = res.data;
    }
  } catch (error: any) {
    ElMessage.error(error.message || '加载活动日志失败');
  }
};

const renderCharts = (trends: any) => {
  // 用户趋势图
  if (usersChartRef.value) {
    if (!usersChart) {
      usersChart = echarts.init(usersChartRef.value);
    }
    usersChart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: trends.users.map((item: any) => item.date) },
      yAxis: { type: 'value' },
      series: [{
        data: trends.users.map((item: any) => item.count),
        type: 'line',
        smooth: true,
        areaStyle: { opacity: 0.3 }
      }]
    });
  }

  // 任务趋势图
  if (tasksChartRef.value) {
    if (!tasksChart) {
      tasksChart = echarts.init(tasksChartRef.value);
    }
    tasksChart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: trends.tasks.map((item: any) => item.date) },
      yAxis: { type: 'value' },
      series: [{
        data: trends.tasks.map((item: any) => item.count),
        type: 'line',
        smooth: true,
        areaStyle: { opacity: 0.3 }
      }]
    });
  }

  // 邀约趋势图
  if (invitationsChartRef.value) {
    if (!invitationsChart) {
      invitationsChart = echarts.init(invitationsChartRef.value);
    }
    invitationsChart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: trends.invitations.map((item: any) => item.date) },
      yAxis: { type: 'value' },
      series: [{
        data: trends.invitations.map((item: any) => item.count),
        type: 'line',
        smooth: true,
        areaStyle: { opacity: 0.3 }
      }]
    });
  }
};

onMounted(() => {
  loadMonitorData();
  loadActivityLog();
});
</script>

<style scoped>
.monitor-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
}

.subtitle {
  color: #909399;
  font-size: 14px;
}

.overview-cards {
  margin-bottom: 20px;
}

.overview-card {
  cursor: pointer;
  transition: transform 0.3s;
}

.overview-card:hover {
  transform: translateY(-5px);
}

.card-content {
  display: flex;
  align-items: center;
}

.card-icon {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
}

.card-info {
  flex: 1;
}

.card-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
  margin-bottom: 8px;
}

.card-label {
  font-size: 14px;
  color: #909399;
}

.trend-charts {
  margin-bottom: 20px;
}

.activity-log {
  margin-bottom: 20px;
}

.activity-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.activity-user {
  font-weight: bold;
  color: #409EFF;
}

.activity-details {
  color: #606266;
}
</style>
