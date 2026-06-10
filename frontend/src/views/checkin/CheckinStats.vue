<template>
  <div class="checkin-stats-container">
    <PageHelp
      title="📈 签到统计"
      description="查看签到数据的统计分析，包括日签到趋势、活跃会员排名、签到时段分布等。"
      :tips="['图表支持导出为图片', '数据每日凌晨自动汇总']"
    />
    <!-- Date Range Picker -->
    <el-card class="filter-card">
      <el-form :inline="true" class="filter-form">
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 300px"
            @change="handleDateRangeChange"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Statistics Cards -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-card-content">
            <div class="stats-icon total">
              <el-icon :size="40"><TrendCharts /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ stats.totalCheckins }}</div>
              <div class="stats-label">总签到次数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-card-content">
            <div class="stats-icon today">
              <el-icon :size="40"><Sunny /></el-icon>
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
          <div class="stats-card-content">
            <div class="stats-icon week">
              <el-icon :size="40"><Calendar /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ stats.weekCheckins }}</div>
              <div class="stats-label">本周签到</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-card-content">
            <div class="stats-icon month">
              <el-icon :size="40"><Month /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ stats.monthCheckins }}</div>
              <div class="stats-label">本月签到</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Charts -->
    <el-row :gutter="20" class="charts-row">
      <!-- Checkin Trend Chart -->
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>签到趋势</span>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>

      <!-- Checkin Type Distribution Chart -->
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>签到类型分布</span>
            </div>
          </template>
          <div ref="typeChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted, onUnmounted } from 'vue';
import { TrendCharts, Sunny, Calendar, Month } from '@element-plus/icons-vue';
import * as echarts from 'echarts';
import { getCheckinStats } from '@/api/checkin.js';
import type { GetCheckinStatsResponse } from '@/api/checkin.js';

// Reactive data
const dateRange = ref(null as any);
const stats = ref({
  totalCheckins: 0,
  todayCheckins: 0,
  weekCheckins: 0,
  monthCheckins: 0,
  checkinsByType: [] as Array<{ checkinType: string; count: number }>,
  checkinsByDate: [] as Array<{ date: string; count: number }>,
});

const trendChartRef = ref<HTMLElement>();
const typeChartRef = ref<HTMLElement>();
let trendChart: echarts.ECharts | null = null;
let typeChart: echarts.ECharts | null = null;

// Methods
async function fetchData() {
  try {
    const params: any = {};

    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0].toISOString().split('T')[0];
      params.endDate = dateRange.value[1].toISOString().split('T')[0];
    }

    const response = await getCheckinStats(params);

    if (response.code === 200) {
      stats.value = {
        totalCheckins: response.data.totalCheckins,
        todayCheckins: response.data.todayCheckins,
        weekCheckins: response.data.weekCheckins,
        monthCheckins: response.data.monthCheckins,
        checkinsByType: response.data.checkinsByType,
        checkinsByDate: response.data.checkinsByDate,
      };

      // Update charts
      updateTrendChart();
      updateTypeChart();
    }
  } catch (error) {
    console.error('Fetch checkin stats error:', error);
  }
}

function handleDateRangeChange() {
  fetchData();
}

function handleReset() {
  dateRange.value = null;
  fetchData();
}

function updateTrendChart() {
  if (!trendChartRef.value) return;

  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value);
  }

  const dates = stats.value.checkinsByDate.map((item) => item.date);
  const counts = stats.value.checkinsByDate.map((item) => item.count);

  const option = {
    title: {
      text: '签到趋势',
    },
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
        name: '签到次数',
        type: 'line',
        data: counts,
        smooth: true,
        areaStyle: {},
      },
    ],
  };

  trendChart.setOption(option);
}

function updateTypeChart() {
  if (!typeChartRef.value) return;

  if (!typeChart) {
    typeChart = echarts.init(typeChartRef.value);
  }

  const data = stats.value.checkinsByType.map((item) => ({
    name: getCheckinTypeText(item.checkinType),
    value: item.count,
  }));

  const option = {
    title: {
      text: '签到类型分布',
    },
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: '签到类型',
        type: 'pie',
        radius: '50%',
        data,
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

  typeChart.setOption(option);
}

function getCheckinTypeText(type: string) {
  const map: Record<string, string> = {
    face: '人脸',
    qrcode: '二维码',
    manual: '手动',
  };
  return map[type] || type;
}

function handleResize() {
  trendChart?.resize();
  typeChart?.resize();
}

// Lifecycle
onMounted(() => {
  fetchData();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  trendChart?.dispose();
  typeChart?.dispose();
});
</script>

<style scoped>
.checkin-stats-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.stats-cards {
  margin-bottom: 20px;
}

.stats-card {
  margin-bottom: 20px;
}

.stats-card-content {
  display: flex;
  align-items: center;
}

.stats-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
}

.stats-icon.total {
  background-color: #e6f7ff;
  color: #1890ff;
}

.stats-icon.today {
  background-color: #f6ffed;
  color: #52c41a;
}

.stats-icon.week {
  background-color: #fff7e6;
  color: #fa8c16;
}

.stats-icon.month {
  background-color: #f9f0ff;
  color: #722ed1;
}

.stats-info {
  flex: 1;
}

.stats-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
}

.stats-label {
  font-size: 14px;
  color: #909399;
  margin-top: 5px;
}

.charts-row {
  margin-top: 20px;
}

.chart-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 400px;
}
</style>
