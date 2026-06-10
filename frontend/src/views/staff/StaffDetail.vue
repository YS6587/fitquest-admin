<template>
  <div class="staff-detail-container">
    <PageHelp
      title="👤 员工详情"
      description="查看员工的完整档案，包括基本信息、排班记录、业绩数据。"
      :tips="['可查看该员工的排班历史和课程安排']"
    />
    <!-- Basic Info Card -->
    <el-card class="info-card">
      <template #header>
        <div class="card-header">
          <h3>员工信息</h3>
          <div>
            <el-button type="primary" @click="handleEdit">编辑</el-button>
            <el-button @click="handleBack">返回</el-button>
          </div>
        </div>
      </template>

      <el-descriptions :column="2" border v-loading="loading">
        <el-descriptions-item label="姓名">{{ staff?.name }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ staff?.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="性别">
          {{ getGenderText(staff?.gender) }}
        </el-descriptions-item>
        <el-descriptions-item label="生日">
          {{ staff?.birthday || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="职位">
          {{ getPositionText(staff?.position) }}
        </el-descriptions-item>
        <el-descriptions-item label="入职日期">
          {{ staff?.hireDate || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(staff?.status)">
            {{ getStatusText(staff?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="关联用户">
          {{ staff?.user?.username || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- Tabs -->
    <el-card class="tabs-card">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="排班记录" name="schedules">
          <el-table :data="schedules" border style="width: 100%">
            <el-table-column prop="workDate" label="工作日期" width="120" />
            <el-table-column prop="startTime" label="开始时间" width="100" />
            <el-table-column prop="endTime" label="结束时间" width="100" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getScheduleStatusTagType(row.status)">
                  {{ getScheduleStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleEditSchedule(row)">
                  编辑
                </el-button>
                <el-button link type="danger" @click="handleDeleteSchedule(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="课程记录" name="courses">
          <el-empty description="暂无课程记录" />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- Edit Schedule Dialog -->
    <el-dialog
      v-model="editScheduleDialogVisible"
      title="编辑排班"
      width="500px"
      @close="handleEditDialogClose"
    >
      <el-form
        ref="editScheduleFormRef"
        :model="editScheduleForm"
        :rules="editScheduleRules"
        label-width="100px"
      >
        <el-form-item label="工作日期" prop="workDate">
          <el-date-picker
            v-model="editScheduleForm.workDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="开始时间" prop="startTime">
          <el-time-picker
            v-model="editScheduleForm.startTime"
            placeholder="选择时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endTime">
          <el-time-picker
            v-model="editScheduleForm.endTime"
            placeholder="选择时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="editScheduleForm.status" placeholder="请选择状态">
            <el-option label="已排班" value="scheduled" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editScheduleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleEditSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getStaffById, getStaffSchedules, deleteStaffSchedule, updateStaffSchedule } from '@/api/staff';
import type { Staff, StaffSchedule } from '@/api/staff';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const staff = ref<Staff | null>(null);
const schedules = ref<StaffSchedule[]>([]);
const activeTab = ref('schedules');

// Edit schedule dialog
const editScheduleDialogVisible = ref(false);
const editScheduleFormRef = ref();
const currentScheduleId = ref<number | null>(null);
const editScheduleForm = ref({
  workDate: null as any,
  startTime: null as any,
  endTime: null as any,
  status: 'scheduled' as const,
});

const editScheduleRules = {
  workDate: [
    { required: true, message: '请选择工作日期', trigger: 'change' },
  ],
  startTime: [
    { required: true, message: '请选择开始时间', trigger: 'change' },
  ],
  endTime: [
    { required: true, message: '请选择结束时间', trigger: 'change' },
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' },
  ],
};

async function fetchStaff() {
  const id = parseInt(route.params.id as string, 10);
  if (isNaN(id)) {
    ElMessage.error('无效的员工ID');
    return;
  }

  loading.value = true;
  try {
    const response = await getStaffById(id);
    if (response.code === 200) {
      staff.value = response.data;
    }
  } catch (error) {
    console.error('Fetch staff error:', error);
  } finally {
    loading.value = false;
  }
}

async function fetchSchedules() {
  const id = parseInt(route.params.id as string, 10);
  try {
    const response = await getStaffSchedules(id);
    if (response.code === 200) {
      schedules.value = response.data;
    }
  } catch (error) {
    console.error('Fetch schedules error:', error);
  }
}

function handleEdit() {
  router.push(`/staff/${route.params.id}/edit`);
}

function handleBack() {
  router.push('/staff');
}

function handleEditSchedule(row: StaffSchedule) {
  currentScheduleId.value = row.id;
  // Parse workDate (format: YYYY-MM-DD)
  editScheduleForm.value.workDate = row.workDate ? new Date(row.workDate) : null;
  // Parse startTime and endTime (format: HH:mm:ss)
  editScheduleForm.value.startTime = row.startTime ? parseTime(row.startTime) : null;
  editScheduleForm.value.endTime = row.endTime ? parseTime(row.endTime) : null;
  editScheduleForm.value.status = row.status;
  editScheduleDialogVisible.value = true;
}

function parseTime(timeStr: string): Date | null {
  if (!timeStr) return null;
  const [hours, minutes] = timeStr.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

function formatTime(date: Date): string {
  return date.toTimeString().split(' ')[0];
}

function handleEditDialogClose() {
  editScheduleFormRef.value?.resetFields();
  currentScheduleId.value = null;
}

async function handleEditSubmit() {
  try {
    const valid = await editScheduleFormRef.value?.validate();
    if (!valid) return;

    if (!currentScheduleId.value) {
      ElMessage.error('排班记录ID不存在');
      return;
    }

    const data = {
      workDate: formatDate(editScheduleForm.value.workDate),
      startTime: formatTime(editScheduleForm.value.startTime),
      endTime: formatTime(editScheduleForm.value.endTime),
      status: editScheduleForm.value.status,
    };

    const response = await updateStaffSchedule(currentScheduleId.value, data);

    if (response.code === 200) {
      ElMessage.success('更新成功');
      editScheduleDialogVisible.value = false;
      fetchSchedules(); // Refresh
    }
  } catch (error: any) {
    if (error !== false) {
      ElMessage.error(error.message || '更新失败');
    }
  }
}

async function handleDeleteSchedule(row: StaffSchedule) {
  try {
    await ElMessageBox.confirm(
      '确定要删除此排班记录吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await deleteStaffSchedule(row.id);

    if (response.code === 200) {
      ElMessage.success('删除成功');
      fetchSchedules();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete schedule error:', error);
    }
  }
}

function getGenderText(gender?: string) {
  const map: Record<string, string> = {
    male: '男',
    female: '女',
    other: '其他',
  };
  return map[gender || ''] || '-';
}

function getPositionText(position?: string) {
  const map: Record<string, string> = {
    coach: '教练',
    reception: '前台',
    admin: '管理员',
  };
  return map[position || ''] || position || '';
}

function getStatusTagType(status?: string) {
  const map: Record<string, string> = {
    active: 'success',
    resigned: 'danger',
  };
  return map[status || ''] || 'info';
}

function getStatusText(status?: string) {
  const map: Record<string, string> = {
    active: '在职',
    resigned: '已离职',
  };
  return map[status || ''] || status || '';
}

function getScheduleStatusTagType(status?: string) {
  const map: Record<string, string> = {
    scheduled: 'primary',
    completed: 'success',
    cancelled: 'danger',
  };
  return map[status || ''] || 'info';
}

function getScheduleStatusText(status?: string) {
  const map: Record<string, string> = {
    scheduled: '已排班',
    completed: '已完成',
    cancelled: '已取消',
  };
  return map[status || ''] || status || '';
}

onMounted(() => {
  fetchStaff();
  fetchSchedules();
});
</script>

<style scoped>
.staff-detail-container {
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

.tabs-card {
  margin-bottom: 20px;
}
</style>
