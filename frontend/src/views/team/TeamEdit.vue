<template>
  <div class="team-edit-container">
    <PageHelp
      title="✏️ 编辑团队"
      description="创建或编辑团队信息，添加/移除团队成员。团队名称和成员组成可随时调整。"
      :tips="['团队创建后可立即在任务系统中使用']"
    />
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>{{ isEdit ? '编辑团队' : '新增团队' }}</h3>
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
        <el-form-item label="团队名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入团队名称" />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            placeholder="请输入团队描述"
            :rows="3"
          />
        </el-form-item>

        <el-form-item label="教练ID" prop="trainerId">
          <el-input v-model="form.trainerId" placeholder="请输入教练ID" />
        </el-form-item>

        <el-form-item label="教练姓名" prop="trainerName">
          <el-input v-model="form.trainerName" placeholder="请输入教练姓名" />
        </el-form-item>

        <el-form-item label="成员ID列表" prop="members">
          <el-input
            v-model="membersInput"
            type="textarea"
            placeholder="请输入成员ID，每行一个"
            :rows="4"
          />
          <div class="form-tip">每行输入一个成员ID</div>
        </el-form-item>

        <el-form-item label="最大成员数" prop="maxMembers">
          <el-input-number
            v-model="form.maxMembers"
            :min="1"
            :max="100"
            placeholder="请输入最大成员数"
          />
        </el-form-item>

        <el-form-item label="状态" prop="status" v-if="isEdit">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="活跃" value="active" />
            <el-option label="停用" value="inactive" />
          </el-select>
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
import { getTeamById, createTeam, updateTeam } from '@/api/team.js';
import type { Team, CreateTeamData, UpdateTeamData } from '@/api/team.js';

const route = useRoute();
const router = useRouter();
const formRef = ref<FormInstance>();

const isEdit = computed(() => !!route.params.id);
const loading = ref(false);
const membersInput = ref('');

const form = reactive({
  name: '',
  description: '',
  trainerId: '',
  trainerName: '',
  members: [] as string[],
  maxMembers: undefined as number | undefined,
  status: 'active' as 'active' | 'inactive',
});

const rules: FormRules = {
  name: [
    { required: true, message: '请输入团队名称', trigger: 'blur' },
  ],
};

async function fetchTeam() {
  if (!isEdit.value) return;

  const id = route.params.id as string;
  try {
    const response = await getTeamById(id);
    if (response.code === 200) {
      const team = response.data;
      form.name = team.name;
      form.description = team.description || '';
      form.trainerId = team.trainerId || '';
      form.trainerName = team.trainerName || '';
      form.maxMembers = team.maxMembers;
      form.status = team.status;

      // Parse members JSON
      if (team.members) {
        try {
          form.members = JSON.parse(team.members);
          membersInput.value = form.members.join('\n');
        } catch {
          form.members = [];
          membersInput.value = '';
        }
      }
    }
  } catch (error) {
    console.error('Fetch team error:', error);
  }
}

async function handleSubmit() {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    // Parse members from textarea
    const members = membersInput.value
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    loading.value = true;

    if (isEdit.value) {
      const id = route.params.id as string;
      const data: UpdateTeamData = {
        name: form.name,
        description: form.description || undefined,
        trainerId: form.trainerId || undefined,
        trainerName: form.trainerName || undefined,
        members: members.length > 0 ? members : undefined,
        maxMembers: form.maxMembers,
        status: form.status,
      };
      const response = await updateTeam(id, data);

      if (response.code === 200) {
        ElMessage.success('更新成功');
        router.push(`/teams/${id}`);
      }
    } else {
      const data: CreateTeamData = {
        name: form.name,
        description: form.description || undefined,
        trainerId: form.trainerId || undefined,
        trainerName: form.trainerName || undefined,
        members: members.length > 0 ? members : undefined,
        maxMembers: form.maxMembers,
        status: 'active',
      };
      const response = await createTeam(data);

      if (response.code === 201 || response.code === 200) {
        ElMessage.success('创建成功');
        router.push('/teams');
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
    fetchTeam();
  }
});
</script>

<style scoped>
.team-edit-container {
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

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}
</style>
