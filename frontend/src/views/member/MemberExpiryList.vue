<template>
  <div class="member-expiry-list-container">
    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="提前天数">
          <el-input-number
            v-model="searchForm.days"
            :min="1"
            :max="90"
            style="width: 120px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="success" @click="handleSendReminder" :disabled="selectedMembers.length === 0">
            发送提醒
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Expiring Members Table -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>即将到期会员 ({{ tableData.length }}人)</h3>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column label="会员姓名" width="120">
          <template #default="{ row }">
            {{ row.name }}
          </template>
        </el-table-column>

        <el-table-column label="手机号" width="150">
          <template #default="{ row }">
            {{ row.phone }}
          </template>
        </el-table-column>

        <el-table-column label="会员卡类型" width="150">
          <template #default="{ row }">
            {{ row.memberCardType?.name || '-' }}
          </template>
        </el-table-column>

        <el-table-column label="到期日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.cardExpireDate) }}
          </template>
        </el-table-column>

        <el-table-column label="剩余天数" width="100">
          <template #default="{ row }">
            <el-tag :type="getDaysRemainingType(row.cardExpireDate)">
              {{ getDaysRemaining(row.cardExpireDate) }}天
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewMember(row)">
              查看
            </el-button>
            <el-button link type="primary" @click="handleSendReminderToMember(row)">
              提醒
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getExpiringMembers, sendExpiryReminder } from '@/api/memberExpiry.js';
import type { Member, GetExpiringMembersParams } from '@/api/memberExpiry.js';

const router = useRouter();

// Reactive data
const loading = ref(false);
const tableData = ref<Member[]>([]);
const selectedMembers = ref<Member[]>([]);

const searchForm = ref({
  days: 7,
});

// Methods
async function fetchData() {
  loading.value = true;
  try {
    const params: GetExpiringMembersParams = {
      days: searchForm.value.days,
    };

    const response = await getExpiringMembers(params);

    if (response.code === 200) {
      tableData.value = response.data;
    }
  } catch (error) {
    console.error('Fetch expiring members error:', error);
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  fetchData();
}

function handleReset() {
  searchForm.value = {
    days: 7,
  };
  fetchData();
}

function handleSelectionChange(selection: Member[]) {
  selectedMembers.value = selection;
}

async function handleSendReminder() {
  if (selectedMembers.value.length === 0) {
    ElMessage.warning('请选择要发送提醒的会员');
    return;
  }

  try {
    await ElMessageBox.confirm(
      `确定要向选中的${selectedMembers.value.length}位会员发送到期提醒吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const memberIds = selectedMembers.value.map(m => m.id);
    const response = await sendExpiryReminder({ memberIds });

    if (response.code === 200) {
      ElMessage.success(`成功发送${response.data.sentCount}条提醒`);
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Send reminder error:', error);
    }
  }
}

async function handleSendReminderToMember(row: Member) {
  try {
    await ElMessageBox.confirm(
      `确定要向会员"${row.name}"发送到期提醒吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await sendExpiryReminder({ memberIds: [row.id] });

    if (response.code === 200) {
      ElMessage.success('提醒发送成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Send reminder error:', error);
    }
  }
}

function handleViewMember(row: Member) {
  router.push(`/members/${row.id}`);
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

function getDaysRemaining(dateStr: string): number {
  if (!dateStr) return 0;
  const expireDate = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffTime = expireDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

function getDaysRemainingType(dateStr: string): string {
  const days = getDaysRemaining(dateStr);
  if (days <= 3) return 'danger';
  if (days <= 7) return 'warning';
  return 'info';
}

function getStatusTagType(status: string) {
  const map: Record<string, string> = {
    active: 'success',
    expired: 'danger',
    frozen: 'warning',
  };
  return map[status] || 'info';
}

function getStatusText(status: string) {
  const map: Record<string, string> = {
    active: '活跃',
    expired: '已过期',
    frozen: '已冻结',
  };
  return map[status] || status;
}

// Lifecycle
onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.member-expiry-list-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.table-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.table-header h3 {
  margin: 0;
  font-size: 18px;
}
</style>
