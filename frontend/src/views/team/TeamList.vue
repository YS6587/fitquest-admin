<template>
  <div class="team-list-container">
    <PageHelp
      title="🤝 团队管理"
      description="创建和管理员工团队，用于任务分配、团队竞赛和业绩统计。团队可以跨岗位组成。"
      :tips="['团队可用于任务系统中的【团队任务】类型', '一个员工可以加入多个团队']"
    />
    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-input
            v-model="searchForm.search"
            placeholder="搜索团队名称/教练"
            clearable
            prefix-icon="Search"
            style="width: 250px"
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="活跃" value="active" />
            <el-option label="停用" value="inactive" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Team Table -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>团队列表</h3>
        <el-button type="primary" @click="handleAdd">新增团队</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column prop="name" label="团队名称" width="150" />
        <el-table-column prop="trainerName" label="教练" width="120" />
        <el-table-column label="成员数量" width="100">
          <template #default="{ row }">
            {{ getMembersCount(row.members) }}
          </template>
        </el-table-column>
        <el-table-column label="最大成员数" width="100">
          <template #default="{ row }">
            {{ row.maxMembers || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="总训练次数" width="100">
          <template #default="{ row }">
            {{ row.totalWorkouts || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="总经验值" width="100">
          <template #default="{ row }">
            {{ row.totalXp || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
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
import { getTeams, deleteTeam } from '@/api/team.js';
import type { Team, GetTeamsParams } from '@/api/team.js';

const router = useRouter();

// Reactive data
const loading = ref(false);
const tableData = ref<Team[]>([]);

const searchForm = ref({
  search: '',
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
    const params: GetTeamsParams = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    };

    if (searchForm.value.search) {
      params.search = searchForm.value.search;
    }

    if (searchForm.value.status) {
      params.status = searchForm.value.status;
    }

    const response = await getTeams(params);

    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.value.total = response.data.total;
    }
  } catch (error) {
    console.error('Fetch teams error:', error);
  } finally {
    loading.value = false;
  }
}

function getMembersCount(membersJson?: string): number {
  if (!membersJson) return 0;
  try {
    const members = JSON.parse(membersJson);
    return Array.isArray(members) ? members.length : 0;
  } catch {
    return 0;
  }
}

function handleSearch() {
  pagination.value.page = 1;
  fetchData();
}

function handleReset() {
  searchForm.value = {
    search: '',
    status: '',
  };
  pagination.value.page = 1;
  fetchData();
}

function handleAdd() {
  router.push('/teams/create');
}

function handleView(row: Team) {
  router.push(`/teams/${row.id}`);
}

function handleEdit(row: Team) {
  router.push(`/teams/${row.id}/edit`);
}

async function handleDelete(row: Team) {
  try {
    await ElMessageBox.confirm(
      `确定要删除团队"${row.name}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await deleteTeam(row.id);

    if (response.code === 200) {
      ElMessage.success('删除成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete team error:', error);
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
    active: 'success',
    inactive: 'info',
  };
  return map[status] || 'info';
}

function getStatusText(status: string) {
  const map: Record<string, string> = {
    active: '活跃',
    inactive: '停用',
  };
  return map[status] || status;
}

// Lifecycle
onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.team-list-container {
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
