<template>
  <div class="course-detail-container">
    <PageHelp
      title="📋 课程详情"
      description="查看课程的详细信息，包括课程描述、上课时间、教练安排、当前预约人数。"
      :tips="['可在此页面查看该课程的所有预约记录']"
    />
    <!-- Basic Info Card -->
    <el-card class="info-card">
      <template #header>
        <div class="card-header">
          <h3>课程详情</h3>
          <div>
            <el-button type="primary" @click="handleEdit">编辑</el-button>
            <el-button @click="handleBack">返回</el-button>
          </div>
        </div>
      </template>

      <el-descriptions :column="2" border v-loading="loading">
        <el-descriptions-item label="课程类型">
          {{ course?.courseType?.name || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="教练">
          {{ course?.coach?.username || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="开始时间">
          {{ formatDateTime(course?.startTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="结束时间">
          {{ formatDateTime(course?.endTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="参与人数">
          {{ course?.currentParticipants || 0 }} / {{ course?.courseType?.maxParticipants || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(course?.status)">
            {{ getStatusText(course?.status) }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- Bookings -->
    <el-card class="bookings-card">
      <template #header>
        <h3>预约会员</h3>
      </template>

      <el-table :data="bookings" border style="width: 100%">
        <el-table-column label="会员姓名" width="150">
          <template #default="{ row }">
            {{ row.member?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="手机号" width="150">
          <template #default="{ row }">
            {{ row.member?.phone || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="预约时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.bookingTime) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getBookingStatusTagType(row.status)">
              {{ getBookingStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="签到时间" width="180">
          <template #default="{ row }">
            {{ row.checkinTime ? formatDateTime(row.checkinTime) : '-' }}
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getCourseById } from '@/api/course.js';
import type { Course, CourseBooking } from '@/api/course.js';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const course = ref<Course | null>(null);
const bookings = ref<CourseBooking[]>([]);

async function fetchCourse() {
  const id = parseInt(route.params.id as string, 10);
  if (isNaN(id)) {
    ElMessage.error('无效的课程ID');
    return;
  }

  loading.value = true;
  try {
    const response = await getCourseById(id);
    if (response.code === 200) {
      course.value = response.data;
      bookings.value = response.data.bookings || [];
    }
  } catch (error) {
    console.error('Fetch course error:', error);
  } finally {
    loading.value = false;
  }
}

function handleEdit() {
  router.push(`/courses/${route.params.id}/edit`);
}

function handleBack() {
  router.push('/courses');
}

function formatDateTime(dateStr: string | undefined): string {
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

function getStatusTagType(status: string | undefined) {
  const map: Record<string, string> = {
    scheduled: 'info',
    ongoing: 'warning',
    completed: 'success',
    cancelled: 'danger',
  };
  return map[status || ''] || 'info';
}

function getStatusText(status: string | undefined) {
  const map: Record<string, string> = {
    scheduled: '已安排',
    ongoing: '进行中',
    completed: '已完成',
    cancelled: '已取消',
  };
  return map[status || ''] || status || '';
}

function getBookingStatusTagType(status: string) {
  const map: Record<string, string> = {
    booked: 'info',
    cancelled: 'danger',
    attended: 'success',
  };
  return map[status] || 'info';
}

function getBookingStatusText(status: string) {
  const map: Record<string, string> = {
    booked: '已预约',
    cancelled: '已取消',
    attended: '已参加',
  };
  return map[status] || status;
}

onMounted(() => {
  fetchCourse();
});
</script>

<style scoped>
.course-detail-container {
  padding: 20px;
}

.info-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
}

.bookings-card {
  margin-bottom: 20px;
}
</style>
