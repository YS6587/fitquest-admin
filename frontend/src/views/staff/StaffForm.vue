<template>
  <div class="staff-form-container">
    <PageHelp
      title="📝 员工表单"
      description="新增或编辑员工档案，包括姓名、手机号、职位、入职日期等信息。"
      :tips="['职位决定员工在小程序端的角色和权限', '手机号需与小程序登录账号一致']"
    />
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>{{ isEdit ? '编辑员工' : '新增员工' }}</h3>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        style="max-width: 600px; margin: 0 auto"
      >
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>

        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="form.gender">
            <el-radio value="male">男</el-radio>
            <el-radio value="female">女</el-radio>
            <el-radio value="other">其他</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="生日" prop="birthday">
          <el-date-picker
            v-model="form.birthday"
            type="date"
            placeholder="请选择生日"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="职位" prop="position">
          <el-select v-model="form.position" placeholder="请选择职位" style="width: 100%">
            <el-option label="教练" value="coach" />
            <el-option label="前台" value="reception" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>

        <el-form-item label="入职日期" prop="hireDate">
          <el-date-picker
            v-model="form.hireDate"
            type="date"
            placeholder="请选择入职日期"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="状态" prop="status" v-if="isEdit">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="在职" value="active" />
            <el-option label="已离职" value="resigned" />
          </el-select>
        </el-form-item>

        <el-form-item label="关联用户" prop="userId">
          <el-input v-model="form.userId" placeholder="请输入用户ID（可选）" />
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
import { getStaffById, createStaff, updateStaff } from '@/api/staff.js';
import type { Staff, CreateStaffData, UpdateStaffData } from '@/api/staff.js';

const route = useRoute();
const router = useRouter();
const formRef = ref<FormInstance>();

const isEdit = computed(() => !!route.params.id);
const loading = ref(false);

const form = reactive({
  name: '',
  phone: '',
  gender: undefined as 'male' | 'female' | 'other' | undefined,
  birthday: undefined as Date | undefined,
  position: '',
  hireDate: undefined as Date | undefined,
  status: 'active' as 'active' | 'resigned',
  userId: undefined as number | undefined,
});

const rules: FormRules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号', trigger: 'blur' },
  ],
  position: [
    { required: true, message: '请选择职位', trigger: 'change' },
  ],
  hireDate: [
    { required: true, message: '请选择入职日期', trigger: 'change' },
  ],
};

async function fetchStaff() {
  if (!isEdit.value) return;

  const id = parseInt(route.params.id as string, 10);
  try {
    const response = await getStaffById(id);
    if (response.code === 200) {
      const staff = response.data;
      form.name = staff.name;
      form.phone = staff.phone || '';
      form.gender = staff.gender;
      form.birthday = staff.birthday ? new Date(staff.birthday) : undefined;
      form.position = staff.position;
      form.hireDate = staff.hireDate ? new Date(staff.hireDate) : undefined;
      form.status = staff.status;
      form.userId = staff.userId;
    }
  } catch (error) {
    console.error('Fetch staff error:', error);
  }
}

async function handleSubmit() {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    loading.value = true;

    if (isEdit.value) {
      const id = parseInt(route.params.id as string, 10);
      const data: UpdateStaffData = {
        name: form.name,
        phone: form.phone || undefined,
        gender: form.gender,
        birthday: form.birthday?.toISOString().split('T')[0],
        position: form.position,
        hireDate: form.hireDate?.toISOString().split('T')[0],
        status: form.status,
        userId: form.userId,
      };
      const response = await updateStaff(id, data);

      if (response.code === 200) {
        ElMessage.success('更新成功');
        router.push(`/staff/${id}`);
      }
    } else {
      const data: CreateStaffData = {
        name: form.name,
        phone: form.phone || undefined,
        gender: form.gender,
        birthday: form.birthday?.toISOString().split('T')[0],
        position: form.position,
        hireDate: form.hireDate?.toISOString().split('T')[0],
        status: 'active',
        userId: form.userId,
      };
      const response = await createStaff(data);

      if (response.code === 200 || response.code === 201) {
        ElMessage.success('创建成功');
        router.push('/staff');
      } else {
        ElMessage.error(response.message || '创建失败');
      }
    }
  } catch (error: any) {
    console.error('Submit error:', error);
    if (error.response?.data?.message) {
      ElMessage.error(error.response.data.message);
    } else {
      ElMessage.error('提交失败，请检查网络连接');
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
    fetchStaff();
  }
});
</script>

<style scoped>
.staff-form-container {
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
