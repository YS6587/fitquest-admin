<template>
  <div class="dashboard-container">
    <!-- Statistics Cards -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-content">
            <div class="stats-icon" style="background-color: #409eff20;">
              <el-icon :size="32" color="#409eff"><User /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ stats.totalMembers }}</div>
              <div class="stats-label">会员总数</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-content">
            <div class="stats-icon" style="background-color: #67c23a20;">
              <el-icon :size="32" color="#67c23a"><Check /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ stats.todayCheckins }}</div>
              <div class="stats-label">今日签到</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-content">
            <div class="stats-icon" style="background-color: #e6a23c20;">
              <el-icon :size="32" color="#e6a23c"><Money /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">¥{{ stats.monthIncome.toFixed(2) }}</div>
              <div class="stats-label">本月收入</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-content">
            <div class="stats-icon" style="background-color: #f56c6c20;">
              <el-icon :size="32" color="#f56c6c"><Calendar /></el-icon>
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
      <el-col :xs="24" :sm="24" :md="12" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>会员增长趋势</span>
              <el-radio-group v-model="memberGrowthGroupBy" size="small" @change="loadMemberGrowth">
                <el-radio-button value="day">按日</el-radio-button>
                <el-radio-button value="month">按月</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="memberGrowthChartRef" class="chart-container"></div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="24" :md="12" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>收入统计</span>
              <el-radio-group v-model="incomeGroupBy" size="small" @change="loadIncomeStats">
                <el-radio-button value="day">按日</el-radio-button>
                <el-radio-button value="month">按月</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="incomeChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Charts Row 2 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :xs="24" :sm="24" :md="12" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>课程热度排行</span>
            </div>
          </template>
          <div ref="coursePopularityChartRef" class="chart-container"></div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="24" :md="12" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>签到趋势</span>
            </div>
          </template>
          <div ref="checkinChartRef" class="chart-container"></div>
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
              <el-icon><DataAnalysis /></el-icon>
              查看报表
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import * as echarts from 'echarts';
import { User, Check, Money, Calendar, DataAnalysis } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import {
  getDashboardStats,
  getMemberGrowthReport,
  getIncomeReport,
  getCoursePopularityReport,
  getCheckinReport,
} from '@/api/report.js';
import type {
  DashboardStats,
} from '@/api/report.js';

const router = useRouter();

// Stats data
const stats = ref<DashboardStats>({
  totalMembers: 0,
  todayCheckins: 0,
  monthIncome: 0,
  activeCourses: 0,
});

// Chart refs
const memberGrowthChartRef = ref<HTMLElement>();
const incomeChartRef = ref<HTMLElement>();
const coursePopularityChartRef = ref<HTMLElement>();
const checkinChartRef = ref<HTMLElement>();

// Chart instances
let memberGrowthChart: echarts.ECharts | null = null;
let incomeChart: echarts.ECharts | null = null;
let coursePopularityChart: echarts.ECharts | null = null;
let checkinChart: echarts.ECharts | null = null;

// Group by options
const memberGrowthGroupBy = ref<'day' | 'month'>('day');
const incomeGroupBy = ref<'day' | 'month'>('day');

// Load dashboard stats
async function loadStats() {
  try {
    const res = await getDashboardStats();
    if (res.data.code === 200) {
      stats.value = res.data.data;
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '加载统计数据失败');
  }
}

// Load member growth report
async function loadMemberGrowth() {
  try {
    const res = await getMemberGrowthReport({ groupBy: memberGrowthGroupBy.value });
    if (res.data.code === 200) {
      const data = res.data.data;
      if (memberGrowthChart) {
        memberGrowthChart.dispose();
      }
      memberGrowthChart = echarts.init(memberGrowthChartRef.value!);
      memberGrowthChart.setOption({
        title: {
          text: '会员增长趋势',
          left: 'center',
          textStyle: { fontSize: 16, fontWeight: 'normal' },
        },
        tooltip: { trigger: 'axis' },
        xAxis: {
          type: 'category',
          data: data.labels || [],
          axisLabel: { rotate: (data.labels || []).length > 10 ? 45 : 0 },
        },
        yAxis: { type: 'value' },
        series: [{
          data: data.data || [],
          type: 'line',
          smooth: true,
          itemStyle: { color: '#409eff' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#409eff40' },
              { offset: 1, color: '#409eff05' },
            ]),
          },
        }],
      });
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '加载会员增长数据失败');
  }
}

// Load income stats
async function loadIncomeStats() {
  try {
    const res = await getIncomeReport({ groupBy: incomeGroupBy.value });
    if (res.data.code === 200) {
      const data = res.data.data;
      if (incomeChart) {
        incomeChart.dispose();
      }
      incomeChart = echarts.init(incomeChartRef.value!);
      incomeChart.setOption({
        title: {
          text: '收入统计',
          left: 'center',
          textStyle: { fontSize: 16, fontWeight: 'normal' },
        },
        tooltip: { trigger: 'axis' },
        xAxis: {
          type: 'category',
          data: data.labels || [],
          axisLabel: { rotate: (data.labels || []).length > 10 ? 45 : 0 },
        },
        yAxis: { type: 'value' },
        series: [{
          data: data.data || [],
          type: 'bar',
          itemStyle: { color: '#e6a23c' },
        }],
      });
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '加载收入统计数据失败');
  }
}

// Load course popularity
async function loadCoursePopularity() {
  try {
    const res = await getCoursePopularityReport({});
    if (res.data.code === 200) {
      const data = res.data.data;
      if (coursePopularityChart) {
        coursePopularityChart.dispose();
      }
      coursePopularityChart = echarts.init(coursePopularityChartRef.value!);
      const pieData = (data.labels || []).map((label: string, index: number) => ({
        name: label,
        value: data.data[index],
      }));
      coursePopularityChart.setOption({
        title: {
          text: '课程热度排行',
          left: 'center',
          textStyle: { fontSize: 16, fontWeight: 'normal' },
        },
        tooltip: { trigger: 'item', formatter: '{a} <br/>{b}: {c} ({d}%)' },
        legend: { orient: 'vertical', left: 'left', top: 'middle' },
        series: [{
          name: '课程热度排行',
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['60%', '50%'],
          data: pieData,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        }],
      });
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '加载课程热度数据失败');
  }
}

// Load checkin report
async function loadCheckinReport() {
  try {
    const res = await getCheckinReport({});
    if (res.data.code === 200) {
      const data = res.data.data;
      if (checkinChart) {
        checkinChart.dispose();
      }
      checkinChart = echarts.init(checkinChartRef.value!);
      checkinChart.setOption({
        title: {
          text: '签到趋势',
          left: 'center',
          textStyle: { fontSize: 16, fontWeight: 'normal' },
        },
        tooltip: { trigger: 'axis' },
        xAxis: {
          type: 'category',
          data: data.labels || [],
          axisLabel: { rotate: (data.labels || []).length > 10 ? 45 : 0 },
        },
        yAxis: { type: 'value' },
        series: [{
          data: data.data || [],
          type: 'line',
          smooth: true,
          itemStyle: { color: '#67c23a' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#67c23a40' },
              { offset: 1, color: '#67c23a05' },
            ]),
          },
        }],
      });
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '加载签到数据失败');
  }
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

// Handle window resize (with debounce)
let resizeTimer: number | null = null;
function handleResize() {
  if (resizeTimer) clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    memberGrowthChart?.resize();
    incomeChart?.resize();
    coursePopularityChart?.resize();
    checkinChart?.resize();
  }, 200);
}

onMounted(async () => {
  // Load all data
  await Promise.all([
    loadStats(),
    loadMemberGrowth(),
    loadIncomeStats(),
    loadCoursePopularity(),
    loadCheckinReport(),
  ]);

  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  memberGrowthChart?.dispose();
  incomeChart?.dispose();
  coursePopularityChart?.dispose();
  checkinChart?.dispose();
});
</script>

<style scoped>
.dashboard-container {
  padding: 0;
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  width: 100%;
  height: 350px;
}

.actions-row {
  margin-bottom: 20px;
}

.quick-actions {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.quick-actions .el-button {
  padding: 20px 30px;
}
</style>
