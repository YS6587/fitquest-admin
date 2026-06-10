<template>
  <div class="staff-schedule-container">
    <PageHelp
      title="📅 排班管理"
      description="为员工安排工作班次，支持按周视图查看。排班结果会在小程序端同步显示。"
      :tips="['拖动时间段即可快速排班', '支持复制上一周的排班']"
    />
    <!-- Header -->
    <div class="page-header">
      <h2>排班管理 - {{ staffName }}</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleCopyLastWeek">
          <el-icon><CopyDocument /></el-icon>
          复制上周排班
        </el-button>
        <el-button @click="handleBack">返回</el-button>
      </div>
    </div>

    <!-- 月份切换 -->
    <div class="month-switcher">
      <el-button-group>
        <el-button @click="prevMonth">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <el-button disabled class="month-label">{{ currentMonthText }}</el-button>
        <el-button @click="nextMonth">
          <el-icon><ArrowRight /></el-icon>
        </el-button>
      </el-button-group>
      <el-button @click="goToday" style="margin-left: 12px">本月</el-button>
    </div>

    <!-- 排班表格 -->
    <div class="schedule-table-wrapper">
      <table class="schedule-table" v-loading="loading">
        <thead>
          <tr>
            <th class="shift-col">班次</th>
            <th
              v-for="day in days"
              :key="day.date"
              :class="['day-col', { weekend: day.isWeekend, today: day.isToday }]"
            >
              <div class="day-header">
                <span class="day-date">{{ day.dayOfMonth }}</span>
                <span class="day-weekday">{{ day.weekdayName }}</span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <!-- 早班行 -->
          <tr>
            <td class="shift-label">
              <span class="shift-name">早班</span>
              <span class="shift-time">9:00 - 18:00</span>
            </td>
            <td
              v-for="day in days"
              :key="'morning-' + day.date"
              :class="['cell', { weekend: day.isWeekend, today: day.isToday }]"
              @click="handleCellClick(day.date, 'morning')"
            >
              <div v-if="getSchedule(day.date, 'morning')" class="schedule-item" :class="getScheduleClass(day.date, 'morning')">
                <span class="staff-name">{{ getSchedule(day.date, 'morning')?.staffName || staffName }}</span>
              </div>
              <div v-else class="empty-cell">
                <el-icon><Plus /></el-icon>
              </div>
            </td>
          </tr>
          <!-- 晚班行 -->
          <tr>
            <td class="shift-label">
              <span class="shift-name">晚班</span>
              <span class="shift-time">12:00 - 21:00</span>
            </td>
            <td
              v-for="day in days"
              :key="'afternoon-' + day.date"
              :class="['cell', { weekend: day.isWeekend, today: day.isToday }]"
              @click="handleCellClick(day.date, 'afternoon')"
            >
              <div v-if="getSchedule(day.date, 'afternoon')" class="schedule-item" :class="getScheduleClass(day.date, 'afternoon')">
                <span class="staff-name">{{ getSchedule(day.date, 'afternoon')?.staffName || staffName }}</span>
              </div>
              <div v-else class="empty-cell">
                <el-icon><Plus /></el-icon>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 图例 -->
    <div class="legend">
      <span class="legend-item"><span class="dot scheduled"></span> 已排班</span>
      <span class="legend-item"><span class="dot completed"></span> 已完成</span>
      <span class="legend-item"><span class="dot cancelled"></span> 已取消</span>
    </div>

    <!-- 新增/编辑排班对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="420px"
      @close="handleDialogClose"
    >
      <el-form
        ref="dialogFormRef"
        :model="dialogForm"
        :rules="dialogRules"
        label-width="80px"
      >
        <el-form-item label="日期">
          <span class="dialog-date">{{ dialogForm.workDate }}</span>
        </el-form-item>

        <el-form-item label="班次">
          <span class="dialog-shift">{{ dialogForm.shiftType === 'morning' ? '早班 (9:00-18:00)' : '晚班 (12:00-21:00)' }}</span>
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-select v-model="dialogForm.status" style="width: 100%">
            <el-option label="已排班" value="scheduled" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button
            v-if="existingSchedule"
            type="danger"
            @click="handleDeleteSchedule"
            :loading="deleteLoading"
          >
            删除排班
          </el-button>
          <div>
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="handleSubmit" :loading="dialogLoading">
              确定
            </el-button>
          </div>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { CopyDocument, ArrowLeft, ArrowRight, Plus } from '@element-plus/icons-vue';
import type { FormInstance, FormRules } from 'element-plus';
import {
  getStaffById,
  getStaffSchedules,
  createStaffSchedule,
  updateStaffSchedule,
  deleteStaffSchedule,
  copyLastWeekSchedule,
} from '@/api/staff.js';
import type { StaffSchedule } from '@/api/staff.js';

const route = useRoute();
const router = useRouter();

const staffId = parseInt(route.params.id as string, 10);
const staffName = ref('');
const loading = ref(false);
const schedules = ref<StaffSchedule[]>([]);

// 当前显示的月份
const currentYear = ref(new Date().getFullYear());
const currentMonth = ref(new Date().getMonth() + 1);

// 对话框
const dialogVisible = ref(false);
const dialogLoading = ref(false);
const deleteLoading = ref(false);
const dialogFormRef = ref<FormInstance>();
const editingScheduleId = ref<number | null>(null);

const dialogForm = reactive({
  workDate: '',
  shiftType: 'morning' as 'morning' | 'afternoon',
  status: 'scheduled' as 'scheduled' | 'completed' | 'cancelled',
});

const dialogRules: FormRules = {
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
};

const dialogTitle = computed(() => (existingSchedule.value ? '编辑排班' : '新增排班'));

const existingSchedule = computed(() =>
  getSchedule(dialogForm.workDate, dialogForm.shiftType)
);

const currentMonthText = computed(() => `${currentYear.value}年${currentMonth.value}月`);

interface DayInfo {
  date: string;
  dayOfMonth: number;
  weekdayName: string;
  isWeekend: boolean;
  isToday: boolean;
}

const days = computed<DayInfo[]>(() => {
  const daysInMonth = new Date(currentYear.value, currentMonth.value, 0).getDate();
  const result: DayInfo[] = [];
  const today = new Date().toISOString().split('T')[0];
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${currentYear.value}-${String(currentMonth.value).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dateObj = new Date(currentYear.value, currentMonth.value - 1, d);
    const dayOfWeek = dateObj.getDay();
    result.push({
      date: dateStr,
      dayOfMonth: d,
      weekdayName: weekdays[dayOfWeek],
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
      isToday: dateStr === today,
    });
  }
  return result;
});

function getSchedule(date: string, shiftType: 'morning' | 'afternoon'): StaffSchedule | undefined {
  return schedules.value.find((s) => {
    if (s.workDate !== date) return false;
    const isMorning = s.startTime <= '12:00';
    return shiftType === 'morning' ? isMorning : !isMorning;
  });
}

function getScheduleClass(date: string, shiftType: 'morning' | 'afternoon') {
  const s = getSchedule(date, shiftType);
  if (!s) return '';
  return `status-${s.status}`;
}

function prevMonth() {
  if (currentMonth.value === 1) {
    currentYear.value--;
    currentMonth.value = 12;
  } else {
    currentMonth.value--;
  }
}

function nextMonth() {
  if (currentMonth.value === 12) {
    currentYear.value++;
    currentMonth.value = 1;
  } else {
    currentMonth.value++;
  }
}

function goToday() {
  currentYear.value = new Date().getFullYear();
  currentMonth.value = new Date().getMonth() + 1;
}

function handleCellClick(date: string, shiftType: 'morning' | 'afternoon') {
  const existing = getSchedule(date, shiftType);
  dialogForm.workDate = date;
  dialogForm.shiftType = shiftType;

  if (existing) {
    editingScheduleId.value = existing.id;
    dialogForm.status = existing.status;
  } else {
    editingScheduleId.value = null;
    dialogForm.status = 'scheduled';
  }
  dialogVisible.value = true;
}

async function handleSubmit() {
  if (!dialogFormRef.value) return;

  try {
    await dialogFormRef.value.validate();
    dialogLoading.value = true;

    const startTime = dialogForm.shiftType === 'morning' ? '09:00:00' : '12:00:00';
    const endTime = dialogForm.shiftType === 'morning' ? '18:00:00' : '21:00:00';

    if (editingScheduleId.value) {
      const response = await updateStaffSchedule(editingScheduleId.value, {
        workDate: dialogForm.workDate,
        startTime,
        endTime,
        status: dialogForm.status,
      });
      if (response.code === 200) {
        ElMessage.success('更新成功');
        dialogVisible.value = false;
        fetchSchedules();
      } else {
        ElMessage.error(response.message || '更新失败');
      }
    } else {
      const response = await createStaffSchedule(staffId, {
        workDate: dialogForm.workDate,
        startTime,
        endTime,
        status: dialogForm.status,
      });
      if (response.code === 200 || response.code === 201) {
        ElMessage.success('新增排班成功');
        dialogVisible.value = false;
        fetchSchedules();
      } else {
        ElMessage.error(response.message || '新增失败');
      }
    }
  } catch (error: any) {
    console.error('Submit error:', error);
    if (error.response?.data?.message) {
      ElMessage.error(error.response.data.message);
    }
  } finally {
    dialogLoading.value = false;
  }
}

async function handleDeleteSchedule() {
  if (!editingScheduleId.value) return;

  try {
    await ElMessageBox.confirm('确定要删除此排班吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    deleteLoading.value = true;
    const response = await deleteStaffSchedule(editingScheduleId.value);
    if (response.code === 200) {
      ElMessage.success('删除成功');
      dialogVisible.value = false;
      fetchSchedules();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  } finally {
    deleteLoading.value = false;
  }
}

async function handleCopyLastWeek() {
  try {
    await ElMessageBox.confirm('确定要复制上周的排班到本周吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info',
    });

    const response = await copyLastWeekSchedule(staffId);
    if (response.code === 200) {
      ElMessage.success(`成功复制了 ${response.data.length} 个排班记录`);
      fetchSchedules();
    } else {
      ElMessage.error(response.message || '复制失败');
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('复制失败');
    }
  }
}

async function fetchStaff() {
  try {
    const response = await getStaffById(staffId);
    if (response.code === 200) {
      staffName.value = response.data.name;
    }
  } catch (error) {
    console.error('Fetch staff error:', error);
  }
}

async function fetchSchedules() {
  loading.value = true;
  try {
    const response = await getStaffSchedules(staffId);
    if (response.code === 200) {
      schedules.value = response.data;
    }
  } catch (error) {
    console.error('Fetch schedules error:', error);
  } finally {
    loading.value = false;
  }
}

function handleDialogClose() {
  dialogFormRef.value?.resetFields();
}

function handleBack() {
  router.push('/staff');
}

onMounted(() => {
  fetchStaff();
  fetchSchedules();
});
</script>

<style scoped>
.staff-schedule-container {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.page-header h2 {
  margin: 0;
  font-size: 22px;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.month-switcher {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.month-label {
  min-width: 120px;
  font-weight: 600;
  font-size: 15px;
}

.schedule-table-wrapper {
  overflow-x: auto;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.schedule-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  min-width: 1200px;
}

.schedule-table th,
.schedule-table td {
  border: 1px solid #ebeef5;
  text-align: center;
  padding: 0;
}

.schedule-table thead th {
  background: #f5f7fa;
  padding: 8px 4px;
  font-weight: 500;
  font-size: 13px;
  color: #606266;
}

.shift-col {
  width: 80px !important;
}

.day-col {
  min-width: 80px;
}

.day-col.weekend {
  background: #faf0f0;
}

.day-col.today {
  background: #ecf5ff;
}

.day-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.day-date {
  font-size: 16px;
  font-weight: 600;
}

.day-weekday {
  font-size: 11px;
  color: #909399;
}

.shift-label {
  background: #f5f7fa;
  padding: 8px;
  width: 80px !important;
}

.shift-name {
  display: block;
  font-weight: 600;
  font-size: 14px;
  color: #303133;
}

.shift-time {
  display: block;
  font-size: 11px;
  color: #909399;
  margin-top: 2px;
}

.cell {
  cursor: pointer;
  height: 60px;
  vertical-align: middle;
  transition: background 0.2s;
}

.cell:hover {
  background: #f0f5ff;
}

.cell.weekend {
  background: #fdf6f6;
}

.cell.weekend:hover {
  background: #fde8e8;
}

.cell.today {
  background: #ecf5ff;
}

.cell.today:hover {
  background: #d9ecff;
}

.schedule-item {
  padding: 4px 6px;
  margin: 2px 4px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}

.schedule-item.status-scheduled {
  background: #e6f0ff;
  color: #409eff;
}

.schedule-item.status-completed {
  background: #e8f5e9;
  color: #67c23a;
}

.schedule-item.status-cancelled {
  background: #fef0f0;
  color: #f56c6c;
  text-decoration: line-through;
}

.staff-name {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #c0c4cc;
  font-size: 16px;
}

.empty-cell:hover {
  color: #409eff;
}

.legend {
  display: flex;
  gap: 20px;
  margin-top: 12px;
  padding: 8px 0;
  font-size: 13px;
  color: #606266;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.dot.scheduled {
  background: #e6f0ff;
  border: 1px solid #409eff;
}

.dot.completed {
  background: #e8f5e9;
  border: 1px solid #67c23a;
}

.dot.cancelled {
  background: #fef0f0;
  border: 1px solid #f56c6c;
}

.dialog-date,
.dialog-shift {
  font-weight: 600;
  color: #303133;
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
