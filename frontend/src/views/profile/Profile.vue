<template>
  <div class="profile-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>个人信息</h3>
        </div>
      </template>

      <el-descriptions :column="2" border v-loading="loading">
        <el-descriptions-item label="用户名">{{ user?.username }}</el-descriptions-item>
        <el-descriptions-item label="角色">
          <el-tag>{{ getRoleText(user?.role) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ user?.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ user?.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="user?.status === 'active' ? 'success' : 'danger'">
            {{ user?.status === 'active' ? '正常' : '锁定' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="最后登录">
          {{ user?.lastLoginAt ? formatDateTime(user.lastLoginAt) : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ user?.createdAt ? formatDateTime(user.createdAt) : '-' }}
        </el-descriptions-item>
      </el-descriptions>

      <div class="actions">
        <el-button type="primary" @click="handleEdit">编辑信息</el-button>
        <el-button @click="handleChangePassword">修改密码</el-button>
      </div>
    </el-card>

    <!-- Edit Dialog -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑个人信息"
      width="500px"
      @close="handleEditDialogClose"
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-width="100px"
      >
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="editForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="editForm.phone" placeholder="请输入手机号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleEditSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- Change Password Dialog -->
    <el-dialog
      v-model="passwordDialogVisible"
      title="修改密码"
      width="500px"
      @close="handlePasswordDialogClose"
    >
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="100px"
      >
        <el-form-item label="旧密码" prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" placeholder="请输入旧密码" show-password />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" placeholder="请确认新密码" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handlePasswordSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getUserProfile, updateUserProfile, changePassword } from '@/api/user';
import type { User } from '@/api/user';

const router = useRouter();

const loading = ref(false);
const user = ref<User | null>(null);

// Edit dialog
const editDialogVisible = ref(false);
const editFormRef = ref();
const editForm = reactive({
  email: '',
  phone: '',
});

const editRules = {
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' },
  ],
};

// Password dialog
const passwordDialogVisible = ref(false);
const passwordFormRef = ref();
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
});

const validateConfirmPassword = (rule: any, value: string, callback: Function) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'));
  } else {
    callback();
  }
};

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入旧密码', trigger: 'blur' },
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' },
  ],
};

async function fetchUserProfile() {
  loading.value = true;
  try {
    const response = await getUserProfile();
    if (response.code === 200) {
      user.value = response.data;
    }
  } catch (error) {
    console.error('Fetch user profile error:', error);
  } finally {
    loading.value = false;
  }
}

function getRoleText(role: any) {
  if (!role) return '-';
  const roleMap: Record<string, string> = {
    owner: '店长',
    coach: '教练',
    reception: '前台',
  };
  return roleMap[role.name] || role.name || '-';
}

function formatDateTime(dateStr: string) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleString('zh-CN', { hour12: false });
}

function handleEdit() {
  if (!user.value) return;
  editForm.email = user.value.email || '';
  editForm.phone = user.value.phone || '';
  editDialogVisible.value = true;
}

function handleEditDialogClose() {
  editFormRef.value?.resetFields();
}

async function handleEditSubmit() {
  try {
    const valid = await editFormRef.value?.validate();
    if (!valid) return;

    const response = await updateUserProfile(editForm);
    if (response.code === 200) {
      ElMessage.success('更新成功');
      editDialogVisible.value = false;
      fetchUserProfile(); // Refresh
    }
  } catch (error: any) {
    if (error !== false) {
      ElMessage.error(error.message || '更新失败');
    }
  }
}

function handleChangePassword() {
  passwordForm.oldPassword = '';
  passwordForm.newPassword = '';
  passwordForm.confirmPassword = '';
  passwordDialogVisible.value = true;
}

function handlePasswordDialogClose() {
  passwordFormRef.value?.resetFields();
}

async function handlePasswordSubmit() {
  try {
    const valid = await passwordFormRef.value?.validate();
    if (!valid) return;

    const response = await changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword,
    });
    if (response.code === 200) {
      ElMessage.success('密码修改成功');
      passwordDialogVisible.value = false;
    }
  } catch (error: any) {
    if (error !== false) {
      ElMessage.error(error.message || '密码修改失败');
    }
  }
}

onMounted(() => {
  fetchUserProfile();
});
</script>

<style scoped>
.profile-container {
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

.actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}
</style>
