<template>
  <div class="equipment-detail-container">
    <PageHelp
      title="🔧 设备详情"
      description="查看设备的详细信息，包括设备档案、维护历史记录。"
      :tips="['可在此页面添加新的维护记录']"
    />
    <!-- Basic Info Card -->
    <el-card class="info-card">
      <template #header>
        <div class="card-header">
          <h3>设备信息</h3>
          <div>
            <el-button type="primary" @click="handleEdit">编辑</el-button>
            <el-button type="success" @click="handleAddMaintenance">新增维护记录</el-button>
            <el-button @click="handleBack">返回</el-button>
          </div>
        </div>
      </template>

      <el-descriptions :column="2" border v-loading="loading">
        <el-descriptions-item label="设备名称">{{ equipment?.name }}</el-descriptions-item>
        <el-descriptions-item label="类型">
          {{ getTypeText(equipment?.type) }}
        </el-descriptions-item>
        <el-descriptions-item label="序列号">{{ equipment?.serialNumber || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(equipment?.status)">
            {{ getStatusText(equipment?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="位置">{{ equipment?.location || '-' }}</el-descriptions-item>
        <el-descriptions-item label="购买日期">
          {{ equipment?.purchaseDate || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ equipment?.notes || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- Maintenance Records Card -->
    <el-card class="maintenance-card">
      <template #header>
        <div class="card-header">
          <h3>维护记录</h3>
        </div>
      </template>

      <el-table :data="maintenanceRecords" border style="width: 100%">
        <el-table-column prop="maintenanceDate" label="维护日期" width="120" />
        <el-table-column prop="description" label="维护描述" />
        <el-table-column prop="cost" label="费用" width="120">
          <template #default="{ row }">
            ¥{{ row.cost?.toFixed(2) || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
      </el-table>

      <el-empty v-if="maintenanceRecords.length === 0" description="暂无维护记录" />
    </el-card>

    <!-- Add Maintenance Dialog -->
    <el-dialog v-model="maintenanceDialogVisible" title="新增维护记录" width="500px">
      <el-form
        ref="maintenanceFormRef"
        :model="maintenanceForm"
        :rules="maintenanceRules"
        label-width="100px"
      >
        <el-form-item label="维护日期" prop="maintenanceDate">
          <el-date-picker
            v-model="maintenanceForm.maintenanceDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="维护描述" prop="description">
          <el-input
            v-model="maintenanceForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入维护描述"
          />
        </el-form-item>

        <el-form-item label="费用" prop="cost">
          <el-input-number
            v-model="maintenanceForm.cost"
            :min="0"
            :precision="2"
            :step="100"
            style="width: 100%"
            placeholder="请输入费用"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="maintenanceDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleMaintenanceSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import { getEquipmentById, createMaintenanceRecord } from '@/api/equipment.js';
import type { Equipment, EquipmentMaintenance } from '@/api/equipment.js';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const equipment = ref<Equipment | null>(null);
const maintenanceRecords = ref<EquipmentMaintenance[]>([]);
const maintenanceDialogVisible = ref(false);
const maintenanceFormRef = ref<FormInstance>();

const maintenanceForm = ref({
  maintenanceDate: '',
  description: '',
  cost: 0,
});

const maintenanceRules = ref<FormRules>({
  maintenanceDate: [
    { required: true, message: '请选择维护日期', trigger: 'change' },
  ],
  description: [
    { required: true, message: '请输入维护描述', trigger: 'blur' },
  ],
});

async function fetchEquipment() {
  const id = parseInt(route.params.id as string, 10);
  if (isNaN(id)) {
    ElMessage.error('无效的设备ID');
    return;
  }

  loading.value = true;
  try {
    const response = await getEquipmentById(id);
    if (response.code === 200) {
      equipment.value = response.data;
      maintenanceRecords.value = response.data.maintenanceRecords || [];
    }
  } catch (error) {
    console.error('Fetch equipment error:', error);
  } finally {
    loading.value = false;
  }
}

function handleEdit() {
  router.push(`/equipment/${route.params.id}/edit`);
}

function handleBack() {
  router.push('/equipment');
}

function handleAddMaintenance() {
  maintenanceForm.value = {
    maintenanceDate: '',
    description: '',
    cost: 0,
  };
  maintenanceDialogVisible.value = true;
}

async function handleMaintenanceSubmit() {
  if (!maintenanceFormRef.value) return;

  try {
    await maintenanceFormRef.value.validate();

    const id = parseInt(route.params.id as string, 10);
    const response = await createMaintenanceRecord(id, maintenanceForm.value);

    if (response.code === 201) {
      ElMessage.success('维护记录添加成功');
      maintenanceDialogVisible.value = false;
      fetchEquipment(); // Refresh data
    }
  } catch (error) {
    console.error('Submit maintenance error:', error);
  }
}

function getTypeText(type?: string) {
  const map: Record<string, string> = {
    cardio: '有氧设备',
    strength: '力量设备',
    accessory: '配件',
  };
  return map[type || ''] || '-';
}

function getStatusTagType(status?: string) {
  const map: Record<string, string> = {
    active: 'success',
    maintenance: 'warning',
    retired: 'danger',
  };
  return map[status || ''] || 'info';
}

function getStatusText(status?: string) {
  const map: Record<string, string> = {
    active: '正常使用',
    maintenance: '维修中',
    retired: '已退役',
  };
  return map[status || ''] || status || '';
}

onMounted(() => {
  fetchEquipment();
});
</script>

<style scoped>
.equipment-detail-container {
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

.maintenance-card {
  margin-bottom: 20px;
}
</style>
