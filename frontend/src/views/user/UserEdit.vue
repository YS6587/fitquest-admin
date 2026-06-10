<template>
  <div class="user-edit-container">
    <PageHelp
      title="✏️ 编辑账号"
      description="编辑用户账号信息，修改角色、重置密码等。角色变更后用户权限立即生效。"
      :tips="['角色变更后用户需重新登录才能生效', '教练角色可以看到排班和课程安排']"
    />
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>{{ isEdit ? '编辑用户' : '新增用户' }}</h3>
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
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入名称" />
        </el-form-item>

        <el-form-item label="手机" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码（新增必填，编辑选填）"
            show-password
          />
        </el-form-item>

        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" placeholder="请选择角色" style="width: 100%">
            <el-option label="前台运营" value="summoner" />
            <el-option label="教练" value="trainer" />
            <el-option label="店长" value="guardian" />
          </el-select>
        </el-form-item>

        <el-form-item label="等级" prop="level">
          <el-input-number v-model="form.level" :min="1" :max="100" />
        </el-form-item>

        <el-form-item label="XP" prop="xp">
          <el-input-number v-model="form.xp" :min="0" />
        </el-form-item>

        <el-form-item label="金币" prop="coins">
          <el-input-number v-model="form.coins" :min="0" />
        </el-form-item>

        <el-form-item label="声誉" prop="reputation">
          <el-input-number v-model="form.reputation" :min="0" />
        </el-form-item>

        <el-form-item label="信用分" prop="credit_score">
          <el-input-number v-model="form.credit_score" :min="0" :max="100" />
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
import { getUserById, createUser, updateUser } from '@/api/user.js';
import type { User, CreateUserParams, UpdateUserParams } from '@/api/user.js';

const route = useRoute();
const router = useRouter();
const formRef = ref<FormInstance>();

const isEdit = computed(() => !!route.params.id);
const loading = ref(false);

const form = reactive({
  name: '',
  phone: '',
  password: '',
  role: 'summoner' as 'summoner' | 'trainer' | 'guardian',
  level: 1,
  xp: 0,
  coins: 0,
  reputation: 0,
  credit_score: 100,
});

const rules: FormRules = {
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号', trigger: 'blur' },
  ],
  password: [
    { required: !isEdit.value, message: '请输入密码', trigger: 'blur' },
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' },
  ],
};

async function fetchUser() {
  if (!isEdit.value) return;

  const id = route.params.id as string;
  try {
    const response = await getUserById(id);
    if (response.code === 200) {
      const user = response.data;
      form.name = user.name;
      form.phone = user.phone;
      form.password = ''; // Password is not returned from backend
      form.role = user.role;
      form.level = user.level || 1;
      form.xp = user.xp || 0;
      form.coins = user.coins || 0;
      form.reputation = user.reputation || 0;
      form.credit_score = user.credit_score || 100;
    }
  } catch (error) {
    console.error('Fetch user error:', error);
  }
}

async function handleSubmit() {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    loading.value = true;

    if (isEdit.value) {
      const id = route.params.id as string;
      const updateData: UpdateUserParams = {
        name: form.name,
        phone: form.phone,
        role: form.role,
        level: form.level,
        xp: form.xp,
        coins: form.coins,
        reputation: form.reputation,
        credit_score: form.credit_score,
      };

      // Only include password if it's provided
      if (form.password) {
        updateData.password = form.password;
      }

      const response = await updateUser(id, updateData);

      if (response.code === 200) {
        ElMessage.success('更新成功');
        router.push('/users');
      }
    } else {
      const createData: CreateUserParams = {
        phone: form.phone,
        password: form.password,
        name: form.name,
        role: form.role,
        level: form.level,
        xp: form.xp,
        coins: form.coins,
        reputation: form.reputation,
        credit_score: form.credit_score,
      };

      const response = await createUser(createData);

      if (response.code === 200) {
        ElMessage.success('创建成功');
        router.push('/users');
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
    fetchUser();
  }
});
</script>

<style scoped>
.user-edit-container {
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
