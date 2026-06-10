<template>
  <div class="achievement-form-container">
    <PageHelp
      title="📝 编辑成就"
      description="创建或编辑成就，设置成就名称、图标、解锁条件、奖励等。"
      :tips="['条件值（如30）表示需要完成该条件30次才能解锁']"
    />
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>{{ isEdit ? '编辑成就' : '新增成就' }}</h3>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        style="max-width: 600px; margin:0 auto"
      >
        <el-form-item label="成就名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入成就名称" />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            placeholder="请输入成就描述"
            :rows="3"
          />
        </el-form-item>

        <el-form-item label="图标" prop="icon">
          <el-input v-model="form.icon" placeholder="请输入图标（emoji）" />
        </el-form-item>

        <el-form-item label="条件类型" prop="conditionType">
          <el-select
            v-model="form.conditionType"
            placeholder="请选择条件类型"
            style="width: 100%"
          >
            <el-option label="每日签到" value="daily_checkin" />
            <el-option label="累计签到" value="total_checkin" />
            <el-option label="邀请好友" value="referral" />
            <el-option label="等级提升" value="level_up" />
            <el-option label="连续天数" value="consecutive_days" />
            <el-option label="任务完成" value="task_complete" />
            <el-option label="经验值达到" value="xp_reached" />
            <el-option label="使用设备" value="equipment_used" />
          </el-select>
        </el-form-item>

        <el-form-item label="条件值" prop="conditionValue">
          <el-input-number
            v-model="form.conditionValue"
            :min="0"
            placeholder="请输入条件值"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="XP奖励" prop="xpReward">
          <el-input-number
            v-model="form.xpReward"
            :min="0"
            placeholder="请输入XP奖励"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="金币奖励" prop="coinReward">
          <el-input-number
            v-model="form.coinReward"
            :min="0"
            placeholder="请输入金币奖励"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="是否启用" prop="isActive">
          <el-switch v-model="form.isActive" />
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
import { getAchievementById, createAchievement, updateAchievement } from '@/api/achievement.js';
import type { Achievement } from '@/api/achievement.js';

const route = useRoute();
const router = useRouter();
const formRef = ref<FormInstance>();

const isEdit = computed(() => !!route.params.id);
const loading = ref(false);

const form = reactive({
  name: '',
  description: '',
  icon: '',
  conditionType: '',
  conditionValue: 0,
  xpReward: 0,
  coinReward: 0,
  isActive: true,
});

const rules: FormRules = {
  name: [
    { required: true, message: '请输入成就名称', trigger: 'blur' },
  ],
  conditionType: [
    { required: true, message: '请选择条件类型', trigger: 'change' },
  ],
  conditionValue: [
    { required: true, message: '请输入条件值', trigger: 'blur' },
  ],
};

async function fetchAchievement() {
  if (!isEdit.value) return;

  const id = route.params.id as string;
  try {
    const response = await getAchievementById(id);
    if (response.code === 200) {
      const achievement = response.data;
      form.name = achievement.name;
      form.description = achievement.description || '';
      form.icon = achievement.icon || '';
      form.conditionType = achievement.conditionType;
      form.conditionValue = achievement.conditionValue;
      form.xpReward = achievement.xpReward || 0;
      form.coinReward = achievement.coinReward || 0;
      form.isActive = achievement.isActive !== false;
    }
  } catch (error) {
    console.error('Fetch achievement error:', error);
  }
}

async function handleSubmit() {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    loading.value = true;

    if (isEdit.value) {
      const id = route.params.id as string;
      const response = await updateAchievement(id, {
        name: form.name,
        description: form.description,
        icon: form.icon,
        conditionType: form.conditionType,
        conditionValue: form.conditionValue,
        xpReward: form.xpReward,
        coinReward: form.coinReward,
        isActive: form.isActive,
      });

      if (response.code === 200) {
        ElMessage.success('更新成功');
        router.push(`/achievements/${id}`);
      }
    } else {
      const response = await createAchievement({
        name: form.name,
        description: form.description,
        icon: form.icon,
        conditionType: form.conditionType,
        conditionValue: form.conditionValue,
        xpReward: form.xpReward,
        coinReward: form.coinReward,
        isActive: form.isActive,
      });

      if (response.code === 200) {
        ElMessage.success('创建成功');
        router.push('/achievements');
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
    fetchAchievement();
  }
});
</script>

<style scoped>
.achievement-form-container {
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
