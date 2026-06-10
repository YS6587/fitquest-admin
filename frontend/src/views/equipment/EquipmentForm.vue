<template>
  <div class="equipment-form-container">
    <PageHelp
      title="📝 设备表单"
      description="新增或编辑设备信息，包括设备名称、型号、购买日期、价格等。"
      :tips="['购买日期用于计算设备折旧']"
    />
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>{{ isEdit ? '编辑设备' : '新增设备' }}</h3>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        style="max-width: 600px; margin:0 auto"
      >
        <el-form-item label="设备名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入设备名称" />
        </el-form-item>

        <el-form-item label="设备类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择设备类型" style="width: 100%">
            <el-option label="有氧设备" value="cardio" />
            <el-option label="力量设备" value="strength" />
            <el-option label="配件" value="accessory" />
          </el-select>
        </el-form-item>

        <el-form-item label="序列号" prop="serialNumber">
          <el-input v-model="form.serialNumber" placeholder="请输入序列号" />
        </el-form-item>

        <el-form-item label="购买日期" prop="purchaseDate">
          <el-date-picker
            v-model="form.purchaseDate"
            type="date"
            placeholder="请选择购买日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="状态" prop="status" v-if="isEdit">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="正常使用" value="active" />
            <el-option label="维修中" value="maintenance" />
            <el-option label="已退役" value="retired" />
          </el-select>
        </el-form-item>

        <el-form-item label="位置" prop="location">
          <el-input v-model="form.location" placeholder="请输入设备位置" />
        </el-form-item>

        <el-form-item label="备注" prop="notes">
          <el-input
            v-model="form.notes"
            type="textarea"
            placeholder="请输入备注信息"
            :rows="3"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="loading">
            提交
          </el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import { getEquipmentById, createEquipment, updateEquipment } from '@/api/equipment.js';
import type { Equipment } from '@/api/equipment.js';

const route = useRoute();
const router = useRouter();
const formRef = ref<FormInstance>();

const isEdit = computed(() => !!route.params.id);
const loading = ref(false);

const form = reactive({
  name: '',
  type: '',
  serialNumber: '',
  purchaseDate: '',
  status: 'active' as 'active' | 'maintenance' | 'retired',
  location: '',
  notes: '',
});

const rules: FormRules = {
  name: [
    { required: true, message: '请输入设备名称', trigger: 'blur' },
  ],
  type: [
    { required: true, message: '请选择设备类型', trigger: 'change' },
  ],
};

async function fetchEquipment() {
  if (!isEdit.value) return;

  const id = parseInt(route.params.id as string, 10);
  try {
    const response = await getEquipmentById(id);
    if (response.code === 200) {
      const equipment = response.data;
      form.name = equipment.name;
      form.type = equipment.type;
      form.serialNumber = equipment.serialNumber || '';
      form.purchaseDate = equipment.purchaseDate || '';
      form.status = equipment.status;
      form.location = equipment.location || '';
      form.notes = equipment.notes || '';
    }
  } catch (error) {
    console.error('Fetch equipment error:', error);
  }
}

async function handleSubmit() {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    loading.value = true;

    if (isEdit.value) {
      const id = parseInt(route.params.id as string, 10);
      const response = await updateEquipment(id, {
        name: form.name,
        type: form.type,
        serialNumber: form.serialNumber || undefined,
        purchaseDate: form.purchaseDate || undefined,
        status: form.status,
        location: form.location || undefined,
        notes: form.notes || undefined,
      });

      if (response.code === 200) {
        ElMessage.success('更新成功');
        router.push(`/equipment/${id}`);
      }
    } else {
      const response = await createEquipment({
        name: form.name,
        type: form.type,
        serialNumber: form.serialNumber || undefined,
        purchaseDate: form.purchaseDate || undefined,
        status: form.status,
        location: form.location || undefined,
        notes: form.notes || undefined,
      });

      if (response.code === 201) {
        ElMessage.success('创建成功');
        router.push('/equipment');
      }
    }
  } catch (error: any) {
    console.error('Submit error:', error);
    if (error.response?.data?.message) {
      ElMessage.error(error.response.data.message);
    }
  } finally {
    loading.value = false;
  }
}

function handleBack() {
  router.back();
}

onMounted(() => {
  if (isEdit.value) {
    fetchEquipment();
  }
});
</script>

<style scoped>
.equipment-form-container {
  padding: 20px;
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
</style>
