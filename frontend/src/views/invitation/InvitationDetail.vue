<template>
  <div class="invitation-detail-container">
    <PageHelp
      title="📋 邀约详情"
      description="查看单条邀约的详细信息，包括客户资料、跟进记录、邀约结果。"
      :tips="['可在此页面更新邀约状态']"
    />
    <el-card v-loading="loading">
      <template #header>
        <div class="card-header">
          <h3>邀约详情</h3>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-descriptions :column="2" border v-if="invitation">
        <el-descriptions-item label="ID">{{ invitation.id }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(invitation.status)">
            {{ getStatusText(invitation.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="客户姓名">{{ invitation.customerName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ invitation.customerPhone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="用户ID">{{ invitation.userId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ invitation.createdAt || '-' }}</el-descriptions-item>
        <el-descriptions-item label="确认时间">{{ invitation.confirmedAt || '-' }}</el-descriptions-item>
      </el-descriptions>

      <div class="action-buttons" v-if="invitation">
        <el-button
          v-if="invitation.status === 'pending'"
          type="success"
          @click="handleConfirm"
        >
          确认邀约
        </el-button>
        <el-button
          v-if="invitation.status === 'confirmed'"
          type="warning"
          @click="handleArrived"
        >
          标记到店
        </el-button>
        <el-button
          v-if="invitation.status === 'pending'"
          type="danger"
          @click="handleReject"
        >
          拒绝邀约
        </el-button>
        <el-button
          v-if="invitation.status !== 'arrived'"
          type="danger"
          @click="handleDelete"
        >
          删除
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getInvitationById, updateInvitationStatus, deleteInvitation } from '@/api/invitation.js';
import type { Invitation } from '@/api/invitation.js';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const invitation = ref<Invitation | null>(null);

async function fetchData() {
  loading.value = true;
  try {
    const id = route.params.id as string;
    const response = await getInvitationById(id);

    if (response.code === 200) {
      invitation.value = response.data;
    }
  } catch (error) {
    console.error('Fetch invitation error:', error);
  } finally {
    loading.value = false;
  }
}

async function handleConfirm() {
  try {
    await ElMessageBox.confirm(
      '确定要确认此邀约吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await updateInvitationStatus(invitation.value!.id, { status: 'confirmed' });

    if (response.code === 200) {
      ElMessage.success('确认成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Confirm invitation error:', error);
    }
  }
}

async function handleArrived() {
  try {
    await ElMessageBox.confirm(
      '确定要标记此邀约已到店吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await updateInvitationStatus(invitation.value!.id, { status: 'arrived' });

    if (response.code === 200) {
      ElMessage.success('标记成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Mark arrived error:', error);
    }
  }
}

async function handleReject() {
  try {
    await ElMessageBox.confirm(
      '确定要拒绝此邀约吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await updateInvitationStatus(invitation.value!.id, { status: 'rejected' });

    if (response.code === 200) {
      ElMessage.success('拒绝成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Reject invitation error:', error);
    }
  }
}

async function handleDelete() {
  try {
    await ElMessageBox.confirm(
      '确定要删除此邀约吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await deleteInvitation(invitation.value!.id);

    if (response.code === 200) {
      ElMessage.success('删除成功');
      handleBack();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete invitation error:', error);
    }
  }
}

function handleBack() {
  router.push('/invitations');
}

function getStatusTagType(status: string) {
  const map: Record<string, string> = {
    pending: 'warning',
    confirmed: 'primary',
    arrived: 'success',
    rejected: 'danger',
    expired: 'info',
  };
  return map[status] || 'info';
}

function getStatusText(status: string) {
  const map: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    arrived: '已到店',
    rejected: '已拒绝',
    expired: '已过期',
  };
  return map[status] || status;
}

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.invitation-detail-container {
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

.action-buttons {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}
</style>
