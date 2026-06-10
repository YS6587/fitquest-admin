<template>
  <div class="task-edit-container">
    <PageHelp
      title="📝 编辑任务"
      description="创建或编辑任务，设置任务名称、类型、难度、经验值奖励、验证方式等。"
      :tips="['自主申报：员工自行标记完成', '拍照上传：需上传照片凭证', '客户确认：需客户扫码确认', '经理审批：需店长审核通过']"
    />
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>{{ isEdit ? '编辑任务' : '新增任务' }}</h3>
          <el-button @click="handleBack">返回列表</el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="task-form"
      >
        <el-form-item label="任务名称" prop="title">
          <el-input v-model="form.title" placeholder="请输入任务名称" maxlength="100" />
        </el-form-item>

        <el-form-item label="任务描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入任务描述"
          />
        </el-form-item>

        <el-form-item label="图标" prop="icon">
          <el-input v-model="form.icon" placeholder="请输入emoji图标" maxlength="10" style="width: 200px" />
          <span class="icon-preview">{{ form.icon || '📋' }}</span>
        </el-form-item>

        <el-form-item label="任务类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择任务类型" style="width: 200px">
            <el-option label="一次性任务" value="one_time" />
            <el-option label="每日任务" value="daily" />
            <el-option label="每周任务" value="weekly" />
            <el-option label="里程碑任务" value="milestone" />
          </el-select>
        </el-form-item>

        <el-form-item label="任务分类" prop="category">
          <el-input v-model="form.category" placeholder="如：力量训练、有氧、柔韧" maxlength="50" style="width: 200px" />
        </el-form-item>

        <el-form-item label="难度" prop="difficulty">
          <el-select v-model="form.difficulty" style="width: 200px">
            <el-option label="简单 (easy)" value="easy" />
            <el-option label="中等 (medium)" value="medium" />
            <el-option label="困难 (hard)" value="hard" />
            <el-option label="专家 (expert)" value="expert" />
          </el-select>
        </el-form-item>

        <el-form-item label="经验值奖励" prop="xpReward">
          <el-input-number v-model="form.xpReward" :min="0" :max="1000" />
        </el-form-item>

        <el-form-item label="能量币奖励" prop="coinReward">
          <el-input-number v-model="form.coinReward" :min="0" :max="1000" />
        </el-form-item>

        <el-form-item label="每日最大次数" prop="maxPerDay">
          <el-input-number v-model="form.maxPerDay" :min="1" :max="99" />
        </el-form-item>

        <el-form-item label="验证方式" prop="verificationType">
          <el-select v-model="form.verificationType" style="width: 250px">
            <el-option label="自主上报 (self_report)" value="self_report" />
            <el-option label="上传照片 (photo_upload)" value="photo_upload" />
            <el-option label="通话记录 (call_log)" value="call_log" />
            <el-option label="客户确认 (customer_confirm)" value="customer_confirm" />
            <el-option label="经理审批 (manager_approve)" value="manager_approve" />
            <el-option label="系统记录 (system_record)" value="system_record" />
            <el-option label="系统计算 (system_calculation)" value="system_calculation" />
            <el-option label="系统排名 (system_ranking)" value="system_ranking" />
          </el-select>
        </el-form-item>

        <el-form-item label="任务步骤" prop="steps">
          <div class="steps-editor">
            <div v-for="(step, index) in form.steps" :key="index" class="step-item">
              <div class="step-num">{{ index + 1 }}</div>
              <div class="step-fields">
                <el-input
                  v-model="step.title"
                  placeholder="步骤标题"
                  class="step-title"
                />
                <el-input
                  v-model="step.description"
                  placeholder="步骤描述"
                  type="textarea"
                  :rows="2"
                  class="step-desc"
                />
              </div>
              <el-button type="danger" circle size="small" @click="removeStep(index)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
            <el-button type="primary" plain @click="addStep">
              <el-icon><Plus /></el-icon>
              添加步骤
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="技巧提示" prop="tips">
          <div class="tips-editor">
            <div v-for="(tip, index) in form.tips" :key="index" class="tip-item">
              <el-input
                v-model="form.tips[index]"
                :placeholder="`提示 ${index + 1}`"
                class="tip-input"
              />
              <el-button type="danger" circle size="small" @click="removeTip(index)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
            <el-button type="primary" plain @click="addTip">
              <el-icon><Plus /></el-icon>
              添加提示
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="验证配置" prop="verificationConfig">
          <el-input
            v-model="verificationConfigStr"
            type="textarea"
            :rows="6"
            placeholder='验证配置 JSON（如：{"targetValue": 1000, "unit": "步"}）'
          />
        </el-form-item>

        <el-form-item label="状态" prop="isActive">
          <el-radio-group v-model="form.isActive">
            <el-radio :value="true">激活</el-radio>
            <el-radio :value="false">未激活</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
            {{ isEdit ? '更新' : '创建' }}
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
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Plus, Delete } from '@element-plus/icons-vue';
import { getTaskById, createTask, updateTask } from '@/api/task';

const router = useRouter();
const route = useRoute();

const isEdit = computed(() => !!route.params.id);
const taskId = computed(() => String(route.params.id));
const formRef = ref();
const submitLoading = ref(false);
const verificationConfigStr = ref('');

const form = reactive({
  title: '',
  description: '',
  type: 'daily' as const,
  category: '',
  difficulty: 'easy' as const,
  xpReward: 10,
  coinReward: 5,
  maxPerDay: 1,
  icon: '📋',
  steps: [] as { title: string; description: string }[],
  tips: [] as string[],
  verificationType: 'self_report' as const,
  verificationConfig: null as any,
  isActive: true,
});

const rules = {
  title: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择任务类型', trigger: 'change' }],
};

function parseSteps(raw: any): { title: string; description: string }[] {
  if (!raw) return [];
  let arr: any[];
  if (typeof raw === 'string') {
    try { arr = JSON.parse(raw); } catch { return []; }
  } else if (Array.isArray(raw)) {
    arr = raw;
  } else {
    return [];
  }
  return arr.map((item: any) => {
    if (typeof item === 'string') return { title: item, description: '' };
    if (typeof item === 'object' && item !== null) {
      return {
        title: item.title || item.step || '',
        description: item.description || '',
      };
    }
    return { title: String(item), description: '' };
  });
}

function parseTips(raw: any): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch { /* ignore */ }
    return [raw];
  }
  return [];
}

function parseVerificationConfig(raw: any): { value: any; str: string } {
  if (!raw) return { value: null, str: '' };
  let parsed = raw;
  if (typeof raw === 'string') {
    try { parsed = JSON.parse(raw); } catch { parsed = null; }
  }
  if (parsed && typeof parsed === 'object') {
    return { value: parsed, str: JSON.stringify(parsed, null, 2) };
  }
  return { value: null, str: '' };
}

const loadTask = async (id: string) => {
  try {
    const res = await getTaskById(id);
    if (res.code === 200) {
      const task = res.data;
      const vcfg = parseVerificationConfig(task.verificationConfig);
      // Map backend fields (name/desc/xp/coins/status) to frontend form fields
      const diffMapReverse: Record<number, string> = { 1: 'easy', 2: 'medium', 3: 'hard', 4: 'expert' };
      Object.assign(form, {
        title: task.name || task.title || '',
        description: task.desc || task.description || '',
        type: task.type || 'daily',
        category: task.category || '',
        difficulty: diffMapReverse[task.difficulty] || task.difficulty || 'easy',
        xpReward: task.xp || task.xpReward || 0,
        coinReward: task.coins || task.coinReward || 0,
        maxPerDay: task.maxPerDay || 1,
        icon: task.icon || '📋',
        steps: parseSteps(task.steps),
        tips: parseTips(task.tips),
        verificationType: task.verificationType || 'self_report',
        verificationConfig: vcfg.value,
        isActive: (task.status === 'active') || (task.isActive !== false),
      });
      verificationConfigStr.value = vcfg.str;
    }
  } catch (error: any) {
    ElMessage.error(error.message || '加载任务失败');
  }
};

const addStep = () => {
  form.steps.push({ title: '', description: '' });
};

const removeStep = (index: number) => {
  form.steps.splice(index, 1);
};

const addTip = () => {
  form.tips.push('');
};

const removeTip = (index: number) => {
  form.tips.splice(index, 1);
};

const handleSubmit = async () => {
  try {
    const valid = await formRef.value?.validate();
    if (!valid) return;

    // Parse verification config
    let verificationConfig = null;
    if (verificationConfigStr.value.trim()) {
      try {
        verificationConfig = JSON.parse(verificationConfigStr.value);
      } catch {
        ElMessage.warning('验证配置 JSON 格式不正确');
        return;
      }
    }

    const data = {
      name: form.title,
      desc: form.description,
      type: form.type,
      category: form.category,
      difficulty: form.difficulty === 'easy' ? 1 : form.difficulty === 'medium' ? 2 : form.difficulty === 'hard' ? 3 : 4,
      xp: form.xpReward,
      coins: form.coinReward,
      maxPerDay: form.maxPerDay,
      icon: form.icon,
      steps: form.steps.filter(s => s.title.trim() !== '' || s.description.trim() !== ''),
      tips: form.tips.filter(t => t.trim() !== ''),
      verificationType: form.verificationType,
      verificationConfig,
      status: form.isActive ? 'active' : 'inactive',
    };

    submitLoading.value = true;
    if (isEdit.value && taskId.value) {
      const res = await updateTask(taskId.value, data);
      if (res.code === 200) {
        ElMessage.success('更新成功');
        router.push('/tasks');
      }
    } else {
      const res = await createTask(data);
      if (res.code === 200) {
        ElMessage.success('创建成功');
        router.push('/tasks');
      }
    }
  } catch (error: any) {
    if (error !== false) {
      ElMessage.error(error.message || '操作失败');
    }
  } finally {
    submitLoading.value = false;
  }
};

const handleBack = () => {
  router.push('/tasks');
};

onMounted(() => {
  if (isEdit.value && taskId.value) {
    loadTask(taskId.value);
  }
});
</script>

<style scoped>
.task-edit-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
}

.task-form {
  max-width: 800px;
}

.icon-preview {
  margin-left: 12px;
  font-size: 28px;
}

.steps-editor,
.tips-editor {
  width: 100%;
}

.step-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 12px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
}

.step-num {
  width: 28px;
  height: 28px;
  line-height: 28px;
  text-align: center;
  background: #409eff;
  color: #fff;
  border-radius: 50%;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}

.step-fields {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.step-title {
  width: 100%;
}

.step-desc {
  width: 100%;
}

.tip-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.tip-input {
  flex: 1;
}
</style>
