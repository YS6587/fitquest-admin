<template>
  <div class="course-calendar-container">
    <el-calendar v-model="currentDate">
      <template #date-cell="{ data }">
        <div class="calendar-cell" @click="handleDateClick(data.day)">
          <div class="calendar-day">{{ data.day.split('-')[2] }}</div>
          <div class="calendar-courses">
            <div
              v-for="course in getCoursesForDate(data.day)"
              :key="course.id"
              class="calendar-course-item"
              :class="getStatusClass(course.status)"
              @click.stop="handleCourseClick(course)"
            >
              {{ course.courseType?.name }}
            </div>
          </div>
        </div>
      </template>
    </el-calendar>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { Course } from '@/api/course.js';

const props = defineProps<{
  courses: Course[];
}>();

const emit = defineEmits<{
  (e: 'view-course', course: Course): void;
}>();

const currentDate = ref(new Date());

function getCoursesForDate(dateStr: string) {
  return props.courses.filter((course) => {
    const courseDate = new Date(course.startTime).toISOString().split('T')[0];
    return courseDate === dateStr;
  });
}

function getStatusClass(status: string) {
  const map: Record<string, string> = {
    scheduled: 'status-scheduled',
    ongoing: 'status-ongoing',
    completed: 'status-completed',
    cancelled: 'status-cancelled',
  };
  return map[status] || 'status-scheduled';
}

function handleDateClick(date: string) {
  // Can expand to show all courses for this date
  console.log('Date clicked:', date);
}

function handleCourseClick(course: Course) {
  emit('view-course', course);
}
</script>

<style scoped>
.course-calendar-container {
  padding: 20px;
}

.calendar-cell {
  min-height: 80px;
  cursor: pointer;
}

.calendar-day {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 5px;
}

.calendar-courses {
  max-height: 60px;
  overflow-y: auto;
}

.calendar-course-item {
  font-size: 12px;
  padding: 2px 5px;
  margin-bottom: 2px;
  border-radius: 3px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-scheduled {
  background-color: #ecf5ff;
  color: #409eff;
}

.status-ongoing {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.status-completed {
  background-color: #f0f9eb;
  color: #67c23a;
}

.status-cancelled {
  background-color: #fef0f0;
  color: #f56c6c;
}
</style>
