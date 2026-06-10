<template>
  <div class="staff-list-container">
    <PageHelp
      title="🧑‍💼 员工管理"
      description="管理场馆内部员工（店长、教练、前台运营）的档案信息。员工通过小程序登录后可在此管理。"
      :tips="['员工需要先有账号（账号管理）才能在此创建档案', '员工与账号通过手机号关联']"
    />
    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索姓名/手机号"
            clearable
            prefix-icon="Search"
            style="width: 250px"
          />
        </el-form-item>

        <el-form-item label="职位">
          <el-select
            v-model="searchForm.position"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option label="教练" value="coach" />
            <el-option label="前台" value="reception" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="在职" value="active" />
            <el-option label="已离职" value="resigned" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Staff Table -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>员工列表</h3>
        <el-button type="primary" @click="handleAdd">新增员工</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="phone" label="手机号" width="150" />
        <el-table-column label="性别" width="80">
          <template #default="{ row }">
            {{ getGenderText(row.gender) }}
          </template>
        </el-table-column>
        <el-table-column label="职位" width="100">
          <template #default="{ row }">
            {{ getPositionText(row.position) }}
          </template>
        </el-table-column>
        <el-table-column label="入职日期" width="120">
          <template #default="{ row }">
            {{ row.hireDate || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">
              查看
            </el-button>
            <el-button link type="primary" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button link type="primary" @click="handleSchedule(row)">
              排班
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
import { getStaffList, deleteStaff } from '@/api/staff.js';
import type { Staff, GetStaffParams } from '@/api/staff.js';

const router = useRouter();

// Reactive data
const loading = ref(false);
const tableData = ref<Staff[]>([]);

const searchForm = ref({
  keyword: '',
  position: '',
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
    const params: GetStaffParams = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    };

    if (searchForm.value.keyword) {
      params.keyword = searchForm.value.keyword;
    }

    if (searchForm.value.position) {
      params.position = searchForm.value.position;
    }

    if (searchForm.value.status) {
      params.status = searchForm.value.status;
    }

    const response = await getStaffList(params);

    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.value.total = response.data.total;
    }
  } catch (error) {
    console.error('Fetch staff error:', error);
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
    keyword: '',
    position: '',
    status: '',
  };
  pagination.value.page = 1;
  fetchData();
}

function handleAdd() {
  router.push('/staff/create');
}

function handleView(row: Staff) {
  router.push(`/staff/${row.id}`);
}

function handleEdit(row: Staff) {
  router.push(`/staff/${row.id}/edit`);
}

function handleSchedule(row: Staff) {
  router.push(`/staff/${row.id}/schedules`);
}

async function handleDelete(row: Staff) {
  try {
    await ElMessageBox.confirm(
      `确定要删除员工"${row.name}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await deleteStaff(row.id);

    if (response.code === 200) {
      ElMessage.success('删除成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete staff error:', error);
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

function getGenderText(gender?: string) {
  const map: Record<string, string> = {
    male: '男',
    female: '女',
    other: '其他',
  };
  return map[gender || ''] || '-';
}

function getPositionText(position: string) {
  const map: Record<string, string> = {
    coach: '教练',
    reception: '前台',
    admin: '管理员',
  };
  return map[position] || position;
}

function getStatusTagType(status: string) {
  const map: Record<string, string> = {
    active: 'success',
    resigned: 'danger',
  };
  return map[status] || 'info';
}

function getStatusText(status: string) {
  const map: Record<string, string> = {
    active: '在职',
    resigned: '已离职',
  };
  return map[status] || status;
}

// Lifecycle
onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.staff-list-container {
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
