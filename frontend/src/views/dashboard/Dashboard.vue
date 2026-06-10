<template>
  <div class="dashboard-container">
    <PageHelp
      title="📊 仪表盘"
      description="查看场馆的核心运营数据概览，包括会员总数、今日签到、本月收入、活跃课程等关键指标，以及会员增长和收入趋势图表。"
      :tips="['顶部卡片展示今日实时数据，点击快捷操作可快速创建会员和课程']"
    />
    <!-- Statistics Cards -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-content">
            <div class="stats-icon" style="background-color: #409eff">
              <el-icon :size="32"><User /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ stats.totalMembers }}</div>
              <div class="stats-label">会员总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-content">
            <div class="stats-icon" style="background-color: #67c23a">
              <el-icon :size="32"><Check /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ stats.todayCheckins }}</div>
              <div class="stats-label">今日签到</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-content">
            <div class="stats-icon" style="background-color: #e6a23c">
              <el-icon :size="32"><Money /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">¥{{ stats.monthIncome.toFixed(2) }}</div>
              <div class="stats-label">本月收入</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-content">
            <div class="stats-icon" style="background-color: #f56c6c">
              <el-icon :size="32"><Calendar /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ stats.activeCourses }}</div>
              <div class="stats-label">活跃课程</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Charts Row 1 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>会员增长趋势</span>
            </div>
          </template>
          <div ref="memberGrowthChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>收入统计</span>
            </div>
          </template>
          <div ref="incomeChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Charts Row 2 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>课程热度</span>
            </div>
          </template>
          <div ref="coursePopularityChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>签到趋势</span>
            </div>
          </template>
          <div ref="checkinChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Quick Actions -->
    <el-row :gutter="20" class="actions-row">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>快捷操作</span>
            </div>
          </template>
          <div class="quick-actions">
            <el-button type="primary" size="large" @click="goToCreateMember">
              <el-icon><User /></el-icon>
              新增会员
            </el-button>
            <el-button type="success" size="large" @click="goToCreateCourse">
              <el-icon><Calendar /></el-icon>
              新增课程
            </el-button>
            <el-button type="warning" size="large" @click="goToReports">
              <el-icon><TrendCharts /></el-icon>
              查看报表
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import * as echarts from 'echarts';
import {
  getDashboardStats,
  getMemberGrowthReport,
  getIncomeReport,
  getCoursePopularityReport,
  getCheckinReport,
} from '@/api/report.js';
import { ElMessage } from 'element-plus';
import {
  User,
  Check,
  Money,
  Calendar,
  TrendCharts,
} from '@element-plus/icons-vue';

const router = useRouter();

// Stats data
const stats = ref({
  totalMembers: 0,
  todayCheckins: 0,
  monthIncome: 0,
  activeCourses: 0,
});

// Chart refs
const memberGrowthChart = ref<HTMLElement | null>(null);
const incomeChart = ref<HTMLElement | null>(null);
const coursePopularityChart = ref<HTMLElement | null>(null);
const checkinChart = ref<HTMLElement | null>(null);

// Chart instances
let memberGrowthChartInstance: echarts.ECharts | null = null;
let incomeChartInstance: echarts.ECharts | null = null;
let coursePopularityChartInstance: echarts.ECharts | null = null;
let checkinChartInstance: echarts.ECharts | null = null;

// Fetch dashboard stats
async function fetchDashboardStats() {
  try {
    const response = await getDashboardStats();
    if (response.data.code === 200) {
      stats.value = response.data.data;
    }
  } catch (error) {
    ElMessage.error('获取仪表盘统计失败');
    console.error('Fetch dashboard stats error:', error);
  }
}

// Fetch member growth data and render chart
async function fetchMemberGrowthData() {
  try {
    const response = await getMemberGrowthReport({
      startDate: getDefaultStartDate(),
      endDate: getDefaultEndDate(),
      groupBy: 'day',
    });
    if (response.data.code === 200) {
      renderMemberGrowthChart(response.data.data);
    }
  } catch (error) {
    ElMessage.error('获取会员增长数据失败');
    console.error('Fetch member growth data error:', error);
  }
}

// Fetch income data and render chart
async function fetchIncomeData() {
  try {
    const response = await getIncomeReport({
      startDate: getDefaultStartDate(),
      endDate: getDefaultEndDate(),
      groupBy: 'day',
    });
    if (response.data.code === 200) {
      renderIncomeChart(response.data.data);
    }
  } catch (error) {
    ElMessage.error('获取收入数据失败');
    console.error('Fetch income data error:', error);
  }
}

// Fetch course popularity data and render chart
async function fetchCoursePopularityData() {
  try {
    const response = await getCoursePopularityReport();
    if (response.data.code === 200) {
      renderCoursePopularityChart(response.data.data);
    }
  } catch (error) {
    ElMessage.error('获取课程热度数据失败');
    console.error('Fetch course popularity data error:', error);
  }
}

// Fetch checkin data and render chart
async function fetchCheckinData() {
  try {
    const response = await getCheckinReport({
      startDate: getDefaultStartDate(),
      endDate: getDefaultEndDate(),
      groupBy: 'day',
    });
    if (response.data.code === 200) {
      renderCheckinChart(response.data.data);
    }
  } catch (error) {
    ElMessage.error('获取签到数据失败');
    console.error('Fetch checkin data error:', error);
  }
}

// Render member growth chart
function renderMemberGrowthChart(data: any[]) {
  if (!memberGrowthChart.value) return;

  if (memberGrowthChartInstance) {
    memberGrowthChartInstance.dispose();
  }

  memberGrowthChartInstance = echarts.init(memberGrowthChart.value);

  const dates = data.map((item) => item.date);
  const counts = data.map((item) => item.count);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: dates,
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        data: counts,
        type: 'line',
        smooth: true,
        areaStyle: {
          opacity: 0.3,
        },
      },
    ],
  };

  memberGrowthChartInstance.setOption(option);
}

// Render income chart
function renderIncomeChart(data: any[]) {
  if (!incomeChart.value) return;

  if (incomeChartInstance) {
    incomeChartInstance.dispose();
  }

  incomeChartInstance = echarts.init(incomeChart.value);

  const dates = data.map((item) => item.date);
  const totals = data.map((item) => item.total);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: dates,
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        data: totals,
        type: 'bar',
        itemStyle: {
          color: '#409eff',
        },
      },
    ],
  };

  incomeChartInstance.setOption(option);
}

// Render course popularity chart
function renderCoursePopularityChart(data: any[]) {
  if (!coursePopularityChart.value) return;

  if (coursePopularityChartInstance) {
    coursePopularityChartInstance.dispose();
  }

  coursePopularityChartInstance = echarts.init(coursePopularityChart.value);

  const names = data.map((item) => item.course_type_name);
  const counts = data.map((item) => item.booking_count);

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: '课程热度',
        type: 'pie',
        radius: '50%',
        data: names.map((name, index) => ({
          name,
          value: counts[index],
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
  };

  coursePopularityChartInstance.setOption(option);
}

// Render checkin chart
function renderCheckinChart(data: any[]) {
  if (!checkinChart.value) return;

  if (checkinChartInstance) {
    checkinChartInstance.dispose();
  }

  checkinChartInstance = echarts.init(checkinChart.value);

  const dates = data.map((item) => item.date);
  const counts = data.map((item) => item.count);

  const option = {
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: dates,
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        data: counts,
        type: 'line',
        smooth: true,
        lineStyle: {
          color: '#67c23a',
        },
        itemStyle: {
          color: '#67c23a',
        },
      },
    ],
  };

  checkinChartInstance.setOption(option);
}

// Get default start date (30 days ago)
function getDefaultStartDate() {
  const date = new Date();
  date.setDate(date.getDate() - 30);
  return date.toISOString().split('T')[0];
}

// Get default end date (today)
function getDefaultEndDate() {
  const date = new Date();
  return date.toISOString().split('T')[0];
}

// Navigation functions
function goToCreateMember() {
  router.push('/members/create');
}

function goToCreateCourse() {
  router.push('/courses/create');
}

function goToReports() {
  router.push('/reports');
}

// Handle window resize
function handleResize() {
  if (memberGrowthChartInstance) {
    memberGrowthChartInstance.resize();
  }
  if (incomeChartInstance) {
    incomeChartInstance.resize();
  }
  if (coursePopularityChartInstance) {
    coursePopularityChartInstance.resize();
  }
  if (checkinChartInstance) {
    checkinChartInstance.resize();
  }
}

onMounted(async () => {
  // Fetch all data
  await Promise.all([
    fetchDashboardStats(),
    fetchMemberGrowthData(),
    fetchIncomeData(),
    fetchCoursePopularityData(),
    fetchCheckinData(),
  ]);

  // Add resize listener
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  // Remove resize listener
  window.removeEventListener('resize', handleResize);

  // Dispose chart instances
  if (memberGrowthChartInstance) {
    memberGrowthChartInstance.dispose();
  }
  if (incomeChartInstance) {
    incomeChartInstance.dispose();
  }
  if (coursePopularityChartInstance) {
    coursePopularityChartInstance.dispose();
  }
  if (checkinChartInstance) {
    checkinChartInstance.dispose();
  }
});
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}

.stats-row {
  margin-bottom: 20px;
}

.stats-card {
  margin-bottom: 20px;
}

.stats-content {
  display: flex;
  align-items: center;
}

.stats-icon {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 16px;
}

.stats-info {
  flex: 1;
}

.stats-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  line-height: 1.2;
}

.stats-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.charts-row {
  margin-bottom: 20px;
}

.chart-container {
  width: 100%;
  height: 350px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.actions-row {
  margin-bottom: 20px;
}

.quick-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
}
</style>
