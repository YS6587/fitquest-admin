<template>
  <div class="invitation-list-container">
    <PageHelp
      title="📞 邀约管理"
      description="查看员工发起的客户邀约记录，包括邀约状态（待跟进/已到访/已成交）、客户信息等。"
      :tips="['邀约由小程序端员工发起', '可用于统计员工的邀约转化率']"
    />
    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-input
            v-model="searchForm.customerPhone"
            placeholder="搜索手机号"
            clearable
            prefix-icon="Search"
            style="width: 200px"
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="待确认" value="pending" />
            <el-option label="已确认" value="confirmed" />
            <el-option label="已到店" value="arrived" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="已过期" value="expired" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Invitation Table -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>邀约列表</h3>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column prop="customerName" label="客户姓名" width="120" />
        <el-table-column prop="customerPhone" label="手机号" width="150" />
        <el-table-column prop="userId" label="用户ID" width="120" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">
            {{ row.createdAt || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="确认时间" width="180">
          <template #default="{ row }">
            {{ row.confirmedAt || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">
              查看
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              link
              type="success"
              @click="handleConfirm(row)"
            >
              确认
            </el-button>
            <el-button
              v-if="row.status === 'confirmed'"
              link
              type="warning"
              @click="handleArrived(row)"
            >
              标记到店
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              link
              type="danger"
              @click="handleReject(row)"
            >
              拒绝
            </el-button>
            <el-button
              v-if="row.status !== 'arrived'"
              link
              type="danger"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- Pagination -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getInvitations, updateInvitationStatus, deleteInvitation } from '@/api/invitation.js';
import type { Invitation, GetInvitationsParams } from '@/api/invitation.js';

const router = useRouter();

// Reactive data
const loading = ref(false);
const tableData = ref<Invitation[]>([]);

const searchForm = ref({
  customerPhone: '',
  status: '',
});

const pagination = ref({
  page: 1,
  pageSize: 10,
  total: 0,
});

// Methods
async function fetchData() {
  loading.value = true;
  try {
    const params: GetInvitationsParams = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    };

    if (searchForm.value.customerPhone) {
      params.customerPhone = searchForm.value.customerPhone;
    }

    if (searchForm.value.status) {
      params.status = searchForm.value.status;
    }

    const response = await getInvitations(params);

    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.value.total = response.data.total;
    }
  } catch (error) {
    console.error('Fetch invitations error:', error);
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  pagination.value.page = 1;
  fetchData();
}

function handleReset() {
  searchForm.value = {
    customerPhone: '',
    status: '',
  };
  pagination.value.page = 1;
  fetchData();
}

function handleView(row: Invitation) {
  router.push(`/invitations/${row.id}`);
}

async function handleConfirm(row: Invitation) {
  try {
    await ElMessageBox.confirm(
      `确定要确认邀约"${row.customerName}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await updateInvitationStatus(row.id, { status: 'confirmed' });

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

async function handleArrived(row: Invitation) {
  try {
    await ElMessageBox.confirm(
      `确定要标记邀约"${row.customerName}"已到店吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await updateInvitationStatus(row.id, { status: 'arrived' });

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

async function handleReject(row: Invitation) {
  try {
    await ElMessageBox.confirm(
      `确定要拒绝邀约"${row.customerName}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await updateInvitationStatus(row.id, { status: 'rejected' });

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

async function handleDelete(row: Invitation) {
  try {
    await ElMessageBox.confirm(
      `确定要删除邀约"${row.customerName}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await deleteInvitation(row.id);

    if (response.code === 200) {
      ElMessage.success('删除成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete invitation error:', error);
    }
  }
}

function handleSizeChange(val: number) {
  pagination.value.pageSize = val;
  pagination.value.page = 1;
  fetchData();
}

function handleCurrentChange(val: number) {
  pagination.value.page = val;
  fetchData();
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

// Lifecycle
onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.invitation-list-container {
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

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
