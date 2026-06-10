<template>
  <div class="checkin-list-container">
    <PageHelp
      title="✅ 签到管理"
      description="查看所有会员和员工的签到记录，支持按日期、会员、课程筛选。签到数据来自小程序端。"
      :tips="['签到记录自动生成，无需手动录入', '可用于统计出勤率和活跃度']"
    />
    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-input
            v-model="searchForm.search"
            placeholder="搜索会员姓名/手机号"
            clearable
            prefix-icon="Search"
            style="width: 250px"
          />
        </el-form-item>

        <el-form-item label="签到类型">
          <el-select
            v-model="searchForm.checkinType"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option label="人脸" value="face" />
            <el-option label="二维码" value="qrcode" />
            <el-option label="手动" value="manual" />
          </el-select>
        </el-form-item>

        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 300px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Checkin Table -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>签到记录</h3>
        <el-button type="primary" @click="handleAdd">新增签到</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column label="会员" width="150">
          <template #default="{ row }">
            {{ row.member?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="手机号" width="150">
          <template #default="{ row }">
            {{ row.member?.phone || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="签到时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.checkinTime) }}
          </template>
        </el-table-column>
        <el-table-column label="签到类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getCheckinTypeTagType(row.checkinType)">
              {{ getCheckinTypeText(row.checkinType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="备注" width="200">
          <template #default="{ row }">
            {{ row.notes || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">
              查看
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
          :current-page="pagination.page"
          :page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @update:current-page="handleCurrentChange"
          @update:page-size="handleSizeChange"
        />
      </div>
    </el-card>

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      @close="handleDialogClose"
    >
      <el-form
        ref="checkinFormRef"
        :model="checkinForm"
        :rules="checkinRules"
        label-width="100px"
      >
        <el-form-item label="会员" prop="memberId">
          <el-select
            v-model="checkinForm.memberId"
            placeholder="请搜索并选择会员"
            filterable
            remote
            :remote-method="searchMembers"
            :loading="memberLoading"
            style="width: 100%"
          >
            <el-option
              v-for="member in memberOptions"
              :key="member.id"
              :label="`${member.name} (${member.phone})`"
              :value="member.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="签到时间" prop="checkinTime">
          <el-date-picker
            v-model="checkinForm.checkinTime"
            type="datetime"
            placeholder="请选择签到时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="签到类型" prop="checkinType">
          <el-select v-model="checkinForm.checkinType" placeholder="请选择签到类型">
            <el-option label="人脸" value="face" />
            <el-option label="二维码" value="qrcode" />
            <el-option label="手动" value="manual" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="notes">
          <el-input
            v-model="checkinForm.notes"
            type="textarea"
            placeholder="请输入备注"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
      </el-dialog>

    <!-- View Dialog -->
    <el-dialog
      v-model="viewDialogVisible"
      title="签到详情"
      width="500px"
      @close="handleViewDialogClose"
    >
      <el-descriptions :column="1" border v-loading="viewLoading">
        <el-descriptions-item label="会员姓名">{{ viewData?.member?.name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ viewData?.member?.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="签到时间">{{ viewData?.checkinTime ? formatDateTime(viewData.checkinTime) : '-' }}</el-descriptions-item>
        <el-descriptions-item label="签到类型">
          <el-tag :type="getCheckinTypeTagType(viewData?.checkinType)">
            {{ getCheckinTypeText(viewData?.checkinType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注">{{ viewData?.notes || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ viewData?.createdAt ? formatDateTime(viewData.createdAt) : '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getCheckins, getCheckinById, createCheckin, deleteCheckin } from '@/api/checkin';
import { getMembers } from '@/api/member';
import type { Checkin, GetCheckinsParams } from '@/api/checkin';
import type { Member } from '@/api/member';

const router = useRouter();

// Reactive data
const loading = ref(false);
const tableData = ref<Checkin[]>([]);
const dialogVisible = ref(false);
const dialogTitle = ref('新增签到');
const checkinFormRef = ref();
const viewDialogVisible = ref(false);
const viewLoading = ref(false);
const viewData = ref<Checkin | null>(null);
const memberLoading = ref(false);
const memberOptions = ref<Member[]>([]);

const searchForm = ref({
  search: '',
  checkinType: '',
  dateRange: null as any,
});

const pagination = ref({
  page: 1,
  pageSize: 10,
  total: 0,
});

const checkinForm = ref({
  memberId: undefined as number | undefined,
  checkinTime: null as any,
  checkinType: 'manual',
  notes: '',
});

const checkinRules = {
  memberId: [
    { required: true, message: '请输入会员ID', trigger: 'blur' },
  ],
  checkinType: [
    { required: true, message: '请选择签到类型', trigger: 'change' },
  ],
};

// Methods
async function searchMembers(query: string) {
  if (!query) {
    memberOptions.value = [];
    return;
  }

  memberLoading.value = true;
  try {
    const response = await getMembers({ search: query, pageSize: 10 });
    if (response.code === 200) {
      memberOptions.value = response.data.items;
    }
  } catch (error) {
    console.error('Search members error:', error);
  } finally {
    memberLoading.value = false;
  }
}

async function fetchData() {
  loading.value = true;
  try {
    const params: GetCheckinsParams = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    };

    if (searchForm.value.search) {
      params.search = searchForm.value.search;
    }

    if (searchForm.value.checkinType) {
      params.checkinType = searchForm.value.checkinType;
    }

    if (searchForm.value.dateRange && searchForm.value.dateRange.length === 2) {
      params.startDate = searchForm.value.dateRange[0].toISOString().split('T')[0];
      params.endDate = searchForm.value.dateRange[1].toISOString().split('T')[0];
    }

    const response = await getCheckins(params);

    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.value.total = response.data.total;
    }
  } catch (error) {
    console.error('Fetch checkins error:', error);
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
    checkinType: '',
    dateRange: null,
  };
  pagination.value.page = 1;
  fetchData();
}

function handleAdd() {
  dialogTitle.value = '新增签到';
  dialogVisible.value = true;
}

async function handleView(row: Checkin) {
  viewLoading.value = true;
  try {
    const response = await getCheckinById(row.id);
    if (response.code === 200) {
      viewData.value = response.data;
      viewDialogVisible.value = true;
    }
  } catch (error: any) {
    console.error('Fetch checkin detail error:', error);
    ElMessage.error(error.message || '加载签到详情失败');
  } finally {
    viewLoading.value = false;
  }
}

function handleViewDialogClose() {
  viewData.value = null;
}

async function handleDelete(row: Checkin) {
  try {
    await ElMessageBox.confirm(
      `确定要删除该签到记录吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await deleteCheckin(row.id);

    if (response.code === 200) {
      ElMessage.success('删除成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete checkin error:', error);
    }
  }
}

function handleDialogClose() {
  checkinForm.value = {
    memberId: undefined,
    checkinTime: null,
    checkinType: 'manual',
    notes: '',
  };
}

async function handleSubmit() {
  try {
    const response = await createCheckin(checkinForm.value);

    if (response.code === 201) {
      ElMessage.success('签到成功');
      dialogVisible.value = false;
      fetchData();
    }
  } catch (error) {
    console.error('Create checkin error:', error);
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

function formatDateTime(dateString: string) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN');
}

function getCheckinTypeTagType(type: string) {
  const map: Record<string, string> = {
    face: 'success',
    qrcode: 'primary',
    manual: 'info',
  };
  return map[type] || 'info';
}

function getCheckinTypeText(type: string) {
  const map: Record<string, string> = {
    face: '人脸',
    qrcode: '二维码',
    manual: '手动',
  };
  return map[type] || type;
}

// Lifecycle
onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.checkin-list-container {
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
