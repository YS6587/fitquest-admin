<template>
  <div class="course-list-container">
    <PageHelp
      title="📅 课程管理"
      description="管理场馆开设的所有课程（如瑜伽、动感单车、私教课等），设置课程时间、教练、最大人数。"
      :tips="['课程关联课程类型和教练', '已预约的课程不能删除，需先取消所有预约']"
    />
    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-select
            v-model="searchForm.courseTypeId"
            placeholder="课程类型"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="type in courseTypes"
              :key="type.id"
              :label="type.name"
              :value="type.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 250px"
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="已安排" value="scheduled" />
            <el-option label="进行中" value="ongoing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>

        <el-form-item class="view-toggle">
          <el-radio-group v-model="viewMode" @change="handleViewChange">
            <el-radio-button value="list">
              <el-icon><List /></el-icon>
              列表
            </el-radio-button>
            <el-radio-button value="calendar">
              <el-icon><Calendar /></el-icon>
              日历
            </el-radio-button>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Course Table or Calendar -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>{{ viewMode === 'list' ? '课程列表' : '课程日历' }}</h3>
        <el-button type="primary" @click="handleAdd">新增课程</el-button>
      </div>

      <!-- List View -->
      <el-table
        v-if="viewMode === 'list'"
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column label="课程类型" width="150">
          <template #default="{ row }">
            {{ row.courseType?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="教练" width="120">
          <template #default="{ row }">
            {{ row.coach?.username || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="开始时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.startTime) }}
          </template>
        </el-table-column>
        <el-table-column label="结束时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.endTime) }}
          </template>
        </el-table-column>
        <el-table-column label="参与人数" width="100">
          <template #default="{ row }">
            {{ row.currentParticipants }} / {{ row.courseType?.maxParticipants || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="350" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">
              查看
            </el-button>
            <el-button link type="primary" @click="handleEdit(row)" v-if="row.status === 'scheduled'">
              编辑
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)" v-if="row.status === 'scheduled'">
              删除
            </el-button>
            <el-button link type="warning" @click="handleCancel(row)" v-if="row.status === 'scheduled' || row.status === 'ongoing'">
              取消
            </el-button>
            <el-button link type="primary" @click="handleReschedule(row)" v-if="row.status === 'scheduled'">
              改期
            </el-button>
            <el-button link type="success" @click="handleCheckin(row)" v-if="row.status === 'scheduled' || row.status === 'ongoing'">
              签到
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- Calendar View -->
      <CourseCalendar
        v-else
        :courses="tableData"
        @view-course="handleView"
      />

      <!-- Pagination (only for list view) -->
      <div v-if="viewMode === 'list'" class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { List, Calendar } from '@element-plus/icons-vue';
import { getCourses, deleteCourse, getCourseTypes, cancelCourse, rescheduleCourse } from '@/api/course.js';
import type { Course, CourseType, GetCoursesParams } from '@/api/course.js';
import CourseCalendar from '@/components/CourseCalendar.vue';

const router = useRouter();

// Reactive data
const loading = ref(false);
const tableData = ref<Course[]>([]);
const courseTypes = ref<CourseType[]>([]);
const viewMode = ref<'list' | 'calendar'>('list');

const searchForm = ref({
  courseTypeId: undefined as number | undefined,
  dateRange: undefined as [Date, Date] | undefined,
  status: '',
});

const pagination = ref({
  page: 1,
  pageSize: 10,
  total: 0,
});

// Methods
async function fetchData() {
  loading.value = true;
  try {
    const params: GetCoursesParams = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    };

    if (searchForm.value.courseTypeId) {
      params.courseTypeId = searchForm.value.courseTypeId;
    }

    if (searchForm.value.dateRange && searchForm.value.dateRange.length === 2) {
      params.startDate = searchForm.value.dateRange[0].toISOString().split('T')[0];
      params.endDate = searchForm.value.dateRange[1].toISOString().split('T')[0];
    }

    if (searchForm.value.status) {
      params.status = searchForm.value.status;
    }

    const response = await getCourses(params);

    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.value.total = response.data.total;
    }
  } catch (error) {
    console.error('Fetch courses error:', error);
  } finally {
    loading.value = false;
  }
}

async function fetchCourseTypes() {
  try {
    const response = await getCourseTypes();
    if (response.code === 200) {
      courseTypes.value = response.data;
    }
  } catch (error) {
    console.error('Fetch course types error:', error);
  }
}

function handleSearch() {
  pagination.value.page = 1;
  fetchData();
}

function handleReset() {
  searchForm.value = {
    courseTypeId: undefined,
    dateRange: undefined,
    status: '',
  };
  pagination.value.page = 1;
  fetchData();
}

function handleViewChange() {
  if (viewMode.value === 'calendar') {
    // For calendar view, fetch all data without pagination
    fetchAllData();
  } else {
    pagination.value.page = 1;
    fetchData();
  }
}

async function fetchAllData() {
  loading.value = true;
  try {
    const params: GetCoursesParams = {};

    if (searchForm.value.courseTypeId) {
      params.courseTypeId = searchForm.value.courseTypeId;
    }

    if (searchForm.value.status) {
      params.status = searchForm.value.status;
    }

    const response = await getCourses(params);

    if (response.code === 200) {
      tableData.value = response.data.items;
    }
  } catch (error) {
    console.error('Fetch all courses error:', error);
  } finally {
    loading.value = false;
  }
}

function handleAdd() {
  router.push('/courses/create');
}

function handleView(row: Course) {
  router.push(`/courses/${row.id}`);
}

function handleEdit(row: Course) {
  router.push(`/courses/${row.id}/edit`);
}

async function handleDelete(row: Course) {
  try {
    await ElMessageBox.confirm(
      `确定要删除课程"${row.courseType?.name}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await deleteCourse(row.id);

    if (response.code === 200) {
      ElMessage.success('删除成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete course error:', error);
    }
  }
}

function handleCheckin(row: Course) {
  router.push(`/courses/${row.id}`);
}

async function handleCancel(row: Course) {
  try {
    await ElMessageBox.confirm(
      `确定要取消课程"${row.courseType?.name}"吗？此操作不可撤销。`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await cancelCourse(row.id);

    if (response.code === 200) {
      ElMessage.success('课程已取消');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Cancel course error:', error);
    }
  }
}

async function handleReschedule(row: Course) {
  try {
    // 弹出对话框让用户选择新的时间
    const { value: formValues } = await ElMessageBox.prompt(
      '请输入新的开始时间和结束时间（格式：YYYY-MM-DD HH:mm，用逗号分隔）',
      '课程改期',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /^\d{4}-\d{2}-\d{2} \d{2}:\d{2},\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/,
        inputErrorMessage: '格式错误，请使用YYYY-MM-DD HH:mm,YYYY-MM-DD HH:mm格式',
      }
    );

    if (formValues) {
      const [newStartTimeStr, newEndTimeStr] = formValues.split(',');
      const newStartTime = new Date(newStartTimeStr).toISOString();
      const newEndTime = new Date(newEndTimeStr).toISOString();

      const response = await rescheduleCourse(row.id, {
        newStartTime,
        newEndTime,
      });

      if (response.code === 200) {
        ElMessage.success('课程已改期');
        fetchData();
      }
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Reschedule course error:', error);
    }
  }
}

function handleSizeChange(val: number) {
  pagination.value.pageSize = val;
  pagination.value.page = 1;
  fetchData();
}

function handleCurrentChange(val: number) {
  pagination.value.page = val;
  fetchData();
}

function formatDateTime(dateStr: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getStatusTagType(status: string) {
  const map: Record<string, string> = {
    scheduled: 'info',
    ongoing: 'warning',
    completed: 'success',
    cancelled: 'danger',
  };
  return map[status] || 'info';
}

function getStatusText(status: string) {
  const map: Record<string, string> = {
    scheduled: '已安排',
    ongoing: '进行中',
    completed: '已完成',
    cancelled: '已取消',
  };
  return map[status] || status;
}

// Lifecycle
onMounted(() => {
  fetchData();
  fetchCourseTypes();
});
</script>

<style scoped>
.course-list-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.view-toggle {
  margin-left: auto;
}

.table-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.table-header h3 {
  margin: 0;
  font-size: 18px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
