<template>
  <div class="member-detail-container">
    <PageHelp
      title="👤 会员详情"
      description="查看会员的完整档案，包括基本信息、会员卡信息、消费记录、签到记录等。"
      :tips="['可在此页面编辑会员信息、更换会员卡类型']"
    />
    <!-- Basic Info Card -->
    <el-card class="info-card">
      <template #header>
        <div class="card-header">
          <h3>会员信息</h3>
          <div>
            <el-button type="primary" @click="handleEdit">编辑</el-button>
            <el-button @click="handleBack">返回</el-button>
          </div>
        </div>
      </template>

      <el-descriptions :column="2" border v-loading="loading">
        <el-descriptions-item label="姓名">{{ member?.name }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ member?.phone }}</el-descriptions-item>
        <el-descriptions-item label="性别">
          {{ getGenderText(member?.gender) }}
        </el-descriptions-item>
        <el-descriptions-item label="生日">
          {{ member?.birthday || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="会员卡类型">
          {{ member?.memberCardType?.name || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="到期日期">
          {{ member?.cardExpireDate || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(member?.status)">
            {{ getStatusText(member?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">
          {{ member?.address || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- Tabs -->
    <el-card class="tabs-card">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="消费记录" name="transactions">
          <el-table :data="transactions" border style="width: 100%">
            <el-table-column prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="row.type === 'income' ? 'success' : 'warning'">
                  {{ row.type === 'income' ? '收入' : '支出' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="金额" width="120">
              <template #default="{ row }">
                ¥{{ row.amount }}
              </template>
            </el-table-column>
            <el-table-column prop="paymentMethod" label="支付方式" width="120" />
            <el-table-column prop="description" label="描述" />
            <el-table-column prop="createdAt" label="时间" width="180" />
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="签到记录" name="checkins">
          <el-empty description="暂无签到记录" />
        </el-tab-pane>

        <el-tab-pane label="预约记录" name="appointments">
          <el-empty description="暂无预约记录" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getMemberById, getMemberTransactions } from '@/api/member.js';
import type { Member, Transaction } from '@/api/member.js';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const member = ref<Member | null>(null);
const transactions = ref<Transaction[]>([]);
const activeTab = ref('transactions');

async function fetchMember() {
  const id = parseInt(route.params.id as string, 10);
  if (isNaN(id)) {
    ElMessage.error('无效的会员ID');
    return;
  }

  loading.value = true;
  try {
    const response = await getMemberById(id);
    if (response.code === 200) {
      member.value = response.data;
    }
  } catch (error) {
    console.error('Fetch member error:', error);
  } finally {
    loading.value = false;
  }
}

async function fetchTransactions() {
  const id = parseInt(route.params.id as string, 10);
  try {
    const response = await getMemberTransactions(id);
    if (response.code === 200) {
      transactions.value = response.data;
    }
  } catch (error) {
    console.error('Fetch transactions error:', error);
  }
}

function handleEdit() {
  router.push(`/members/${route.params.id}/edit`);
}

function handleBack() {
  router.push('/members');
}

function getGenderText(gender?: string) {
  const map: Record<string, string> = {
    male: '男',
    female: '女',
    other: '其他',
  };
  return map[gender || ''] || '-';
}

function getStatusTagType(status?: string) {
  const map: Record<string, string> = {
    active: 'success',
    expired: 'warning',
    frozen: 'danger',
  };
  return map[status || ''] || 'info';
}

function getStatusText(status?: string) {
  const map: Record<string, string> = {
    active: '正常',
    expired: '已过期',
    frozen: '已冻结',
  };
  return map[status || ''] || status || '';
}

onMounted(() => {
  fetchMember();
  fetchTransactions();
});
</script>

<style scoped>
.member-detail-container {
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
