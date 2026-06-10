<template>
  <div class="user-list-container">
    <PageHelp
      title="🔐 账号管理"
      description="管理所有可登录小程序的用户账号，包括角色分配（前台运营/教练/店长）、权限控制。小程序微信登录后自动创建账号。"
      :tips="['角色决定用户在小程序中的功能和权限', '微信昵称登录后自动同步到此页面']"
    />
    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-input
            v-model="searchForm.search"
            placeholder="搜索名称/手机号"
            clearable
            prefix-icon="Search"
            style="width: 250px"
          />
        </el-form-item>

        <el-form-item label="角色">
          <el-select
            v-model="searchForm.role"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="前台运营" value="summoner" />
            <el-option label="教练" value="trainer" />
            <el-option label="店长" value="guardian" />
            <el-option label="会员" value="member" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- User Table -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>用户列表</h3>
        <el-button type="primary" @click="handleAdd">新增用户</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column prop="name" label="名称" width="120" />
        <el-table-column prop="phone" label="手机" width="150" />
        <el-table-column label="角色" width="100">
          <template #default="{ row }">
            <el-tag :type="getRoleTagType(row.role)">
              {{ getRoleText(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="level" label="等级" width="80" />
        <el-table-column prop="xp" label="XP" width="80" />
        <el-table-column prop="coins" label="金币" width="80" />
        <el-table-column prop="credit_score" label="信用分" width="80" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">
              查看
            </el-button>
            <el-button link type="primary" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">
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
import { getUsers, deleteUser } from '@/api/user.js';
import type { User, GetUsersParams } from '@/api/user.js';

const router = useRouter();

// Reactive data
const loading = ref(false);
const tableData = ref<User[]>([]);

const searchForm = ref({
  search: '',
  role: '',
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
    const params: GetUsersParams = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    };

    if (searchForm.value.search) {
      params.search = searchForm.value.search;
    }

    if (searchForm.value.role) {
      params.role = searchForm.value.role;
    }

    const response = await getUsers(params);

    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.value.total = response.data.total;
    }
  } catch (error) {
    console.error('Fetch users error:', error);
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
    search: '',
    role: '',
  };
  pagination.value.page = 1;
  fetchData();
}

function handleAdd() {
  router.push('/users/create');
}

function handleView(row: User) {
  router.push(`/users/${row.id}`);
}

function handleEdit(row: User) {
  router.push(`/users/${row.id}/edit`);
}

async function handleDelete(row: User) {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户"${row.name}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await deleteUser(row.id);

    if (response.code === 200) {
      ElMessage.success('删除成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete user error:', error);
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

function getRoleTagType(role: string) {
  const map: Record<string, string> = {
    guardian: 'danger',
    trainer: 'warning',
    coach: 'warning',
    summoner: 'success',
    mentor: 'success',
    member: 'info',
    admin: 'danger',
  };
  return map[role] || 'info';
}

function getRoleText(role: string) {
  const map: Record<string, string> = {
    guardian: '店长',
    trainer: '教练',
    coach: '教练',
    summoner: '前台运营',
    mentor: '前台运营',
    member: '会员',
    admin: '管理员',
    monitor: '监控员',
    user: '用户',
  };
  return map[role] || role;
}

// Lifecycle
onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.user-list-container {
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
