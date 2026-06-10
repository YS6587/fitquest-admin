<template>
  <div class="member-list-container">
    <PageHelp
      title="👥 会员管理"
      description="管理场馆所有健身会员信息，包括会员卡类型、有效期、标签等。支持按姓名、手机号、会员卡类型筛选。"
      :tips="['点击会员姓名可查看详情和消费记录', '到期会员会自动标记为【已过期】状态']"
    />
    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-input
            v-model="searchForm.search"
            placeholder="搜索姓名/手机号"
            clearable
            prefix-icon="Search"
            style="width: 250px"
          />
        </el-form-item>

        <el-form-item label="会员卡类型">
          <el-select
            v-model="searchForm.memberCardTypeId"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="type in cardTypes"
              :key="type.id"
              :label="type.name"
              :value="type.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="正常" value="active" />
            <el-option label="已过期" value="expired" />
            <el-option label="已冻结" value="frozen" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Member Table -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>会员列表</h3>
        <el-button type="primary" @click="handleAdd">新增会员</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="phone" label="手机号" width="150" />
        <el-table-column label="会员卡类型" width="150">
          <template #default="{ row }">
            {{ row.memberCardType?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="到期日期" width="150">
          <template #default="{ row }">
            {{ row.cardExpireDate || '-' }}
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
import { getMembers, deleteMember, getMemberCardTypes } from '@/api/member.js';
import type { Member, MemberCardType, GetMembersParams } from '@/api/member.js';

const router = useRouter();

// Reactive data
const loading = ref(false);
const tableData = ref<Member[]>([]);
const cardTypes = ref<MemberCardType[]>([]);

const searchForm = ref({
  search: '',
  memberCardTypeId: undefined as number | undefined,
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
    const params: GetMembersParams = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    };

    if (searchForm.value.search) {
      params.search = searchForm.value.search;
    }

    if (searchForm.value.memberCardTypeId) {
      params.memberCardTypeId = searchForm.value.memberCardTypeId;
    }

    if (searchForm.value.status) {
      params.status = searchForm.value.status;
    }

    const response = await getMembers(params);

    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.value.total = response.data.total;
    }
  } catch (error) {
    console.error('Fetch members error:', error);
  } finally {
    loading.value = false;
  }
}

async function fetchCardTypes() {
  try {
    const response = await getMemberCardTypes();
    if (response.code === 200) {
      cardTypes.value = response.data;
    }
  } catch (error) {
    console.error('Fetch card types error:', error);
  }
}

function handleSearch() {
  pagination.value.page = 1;
  fetchData();
}

function handleReset() {
  searchForm.value = {
    search: '',
    memberCardTypeId: undefined,
    status: '',
  };
  pagination.value.page = 1;
  fetchData();
}

function handleAdd() {
  router.push('/members/create');
}

function handleView(row: Member) {
  router.push(`/members/${row.id}`);
}

function handleEdit(row: Member) {
  router.push(`/members/${row.id}/edit`);
}

async function handleDelete(row: Member) {
  try {
    await ElMessageBox.confirm(
      `确定要删除会员"${row.name}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await deleteMember(row.id);

    if (response.code === 200) {
      ElMessage.success('删除成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete member error:', error);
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
    expired: 'warning',
    frozen: 'danger',
  };
  return map[status] || 'info';
}

function getStatusText(status: string) {
  const map: Record<string, string> = {
    active: '正常',
    expired: '已过期',
    frozen: '已冻结',
  };
  return map[status] || status;
}

// Lifecycle
onMounted(() => {
  fetchData();
  fetchCardTypes();
});
</script>

<style scoped>
.member-list-container {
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
