<template>
  <div class="finance-report-container">
    <PageHelp
      title="📊 财务报表"
      description="查看场馆的收入支出统计报表，支持按月/按类型汇总，图表化展示。"
      :tips="['支持导出Excel报表', '数据来源于财务记录模块']"
    />
    <!-- Filters -->
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 280px"
          />
        </el-form-item>

        <el-form-item label="统计维度">
          <el-select
            v-model="filterForm.groupBy"
            placeholder="请选择"
            style="width: 120px"
          >
            <el-option label="按日" value="day" />
            <el-option label="按月" value="month" />
            <el-option label="按年" value="year" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Statistics Cards -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="8">
        <el-card class="stats-card income-card">
          <div class="stats-content">
            <div class="stats-icon">
              <el-icon :size="48" color="#67C23A"><TrendCharts /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-label">总收入</div>
              <div class="stats-value">¥{{ reportData.summary.totalIncome.toFixed(2) }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stats-card expense-card">
          <div class="stats-content">
            <div class="stats-icon">
              <el-icon :size="48" color="#F56C6C"><TrendCharts /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-label">总支出</div>
              <div class="stats-value">¥{{ reportData.summary.totalExpense.toFixed(2) }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stats-card profit-card">
          <div class="stats-content">
            <div class="stats-icon">
              <el-icon :size="48" color="#409EFF"><TrendCharts /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-label">净利润</div>
              <div class="stats-value">¥{{ reportData.summary.netProfit.toFixed(2) }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Charts Row -->
    <el-row :gutter="20" class="charts-row">
      <!-- Income/Expense Trend Chart -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>收支趋势</span>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container" />
        </el-card>
      </el-col>

      <!-- Category Distribution Chart -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>类别分布</span>
            </div>
          </template>
          <div ref="categoryChartRef" class="chart-container" />
        </el-card>
      </el-col>
    </el-row>

    <!-- Second Charts Row -->
    <el-row :gutter="20" class="charts-row">
      <!-- Income by Category -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>收入类别分布</span>
            </div>
          </template>
          <div ref="incomeCategoryChartRef" class="chart-container" />
        </el-card>
      </el-col>

      <!-- Expense by Category -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>支出类别分布</span>
            </div>
          </template>
          <div ref="expenseCategoryChartRef" class="chart-container" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import { TrendCharts } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import * as echarts from 'echarts';
import { getFinanceReport } from '@/api/finance.js';
import type { FinanceReport } from '@/api/finance.js';

const filterForm = ref({
  dateRange: null as [string, string] | null,
  groupBy: 'day' as 'day' | 'month' | 'year',
});

const reportData = ref<FinanceReport>({
  summary: {
    totalIncome: 0,
    totalExpense: 0,
    netProfit: 0,
  },
  incomeByCategory: [],
  expenseByCategory: [],
  incomeTrend: [],
  expenseTrend: [],
});

const trendChartRef = ref<HTMLElement>();
const categoryChartRef = ref<HTMLElement>();
const incomeCategoryChartRef = ref<HTMLElement>();
const expenseCategoryChartRef = ref<HTMLElement>();

let trendChart: echarts.ECharts | null = null;
let categoryChart: echarts.ECharts | null = null;
let incomeCategoryChart: echarts.ECharts | null = null;
let expenseCategoryChart: echarts.ECharts | null = null;

// Methods
async function fetchReport() {
  try {
    const params: any = {
      groupBy: filterForm.value.groupBy,
    };

    if (filterForm.value.dateRange) {
      params.startDate = filterForm.value.dateRange[0];
      params.endDate = filterForm.value.dateRange[1];
    }

    const response = await getFinanceReport(params);

    if (response.code === 200) {
      reportData.value = response.data;
      nextTick(() => {
        renderCharts();
      });
    }
  } catch (error) {
    console.error('Fetch report error:', error);
    ElMessage.error('获取报表数据失败');
  }
}

function renderCharts() {
  renderTrendChart();
  renderCategoryChart();
  renderIncomeCategoryChart();
  renderExpenseCategoryChart();
}

function renderTrendChart() {
  if (!trendChartRef.value) return;

  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value);
  }

  const dates = reportData.value.incomeTrend.map(item => item.date);
  const incomeData = reportData.value.incomeTrend.map(item => item.total);
  const expenseData = reportData.value.expenseTrend.map(item => item.total);

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
      },
    },
    legend: {
      data: ['收入', '支出'],
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates,
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '收入',
        type: 'line',
        smooth: true,
        data: incomeData,
        itemStyle: {
          color: '#67C23A',
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.3)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.05)' },
          ]),
        },
      },
      {
        name: '支出',
        type: 'line',
        smooth: true,
        data: expenseData,
        itemStyle: {
          color: '#F56C6C',
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245, 108, 108, 0.3)' },
            { offset: 1, color: 'rgba(245, 108, 108, 0.05)' },
          ]),
        },
      },
    ],
  };

  trendChart.setOption(option);
}

function renderCategoryChart() {
  if (!categoryChartRef.value) return;

  if (!categoryChart) {
    categoryChart = echarts.init(categoryChartRef.value);
  }

  const incomeCategories = reportData.value.incomeByCategory.map(item => ({
    name: item.category,
    value: item.total,
  }));

  const expenseCategories = reportData.value.expenseByCategory.map(item => ({
    name: item.category,
    value: item.total,
  }));

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: ¥{c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: '收入类别',
        type: 'pie',
        radius: ['20%', '40%'],
        center: ['25%', '50%'],
        label: {
          show: false,
        },
        data: incomeCategories,
      },
      {
        name: '支出类别',
        type: 'pie',
        radius: ['20%', '40%'],
        center: ['75%', '50%'],
        label: {
          show: false,
        },
        data: expenseCategories,
      },
    ],
  };

  categoryChart.setOption(option);
}

function renderIncomeCategoryChart() {
  if (!incomeCategoryChartRef.value) return;

  if (!incomeCategoryChart) {
    incomeCategoryChart = echarts.init(incomeCategoryChartRef.value);
  }

  const data = reportData.value.incomeByCategory.map(item => ({
    name: item.category,
    value: item.total,
  }));

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: '10%',
    },
    series: [
      {
        name: '收入类别',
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

  incomeCategoryChart.setOption(option);
}

function renderExpenseCategoryChart() {
  if (!expenseCategoryChartRef.value) return;

  if (!expenseCategoryChart) {
    expenseCategoryChart = echarts.init(expenseCategoryChartRef.value);
  }

  const data = reportData.value.expenseByCategory.map(item => ({
    name: item.category,
    value: item.total,
  }));

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: '10%',
    },
    series: [
      {
        name: '支出类别',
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

  expenseCategoryChart.setOption(option);
}

function handleSearch() {
  fetchReport();
}

function handleReset() {
  filterForm.value = {
    dateRange: null,
    groupBy: 'day',
  };
  fetchReport();
}

function handleResize() {
  trendChart?.resize();
  categoryChart?.resize();
  incomeCategoryChart?.resize();
  expenseCategoryChart?.resize();
}

// Lifecycle
onMounted(() => {
  fetchReport();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  trendChart?.dispose();
  categoryChart?.dispose();
  incomeCategoryChart?.dispose();
  expenseCategoryChart?.dispose();
});
</script>

<style scoped>
.finance-report-container {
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

.stats-row {
  margin-bottom: 20px;
}

.stats-card {
  transition: all 0.3s;
}

.stats-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stats-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stats-icon {
  flex-shrink: 0;
}

.stats-info {
  flex: 1;
}

.stats-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stats-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
}

.income-card .stats-value {
  color: #67C23A;
}

.expense-card .stats-value {
  color: #F56C6C;
}

.profit-card .stats-value {
  color: #409EFF;
}

.charts-row {
  margin-bottom: 20px;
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
  width: 100%;
  height: 350px;
}
</style>
