<template>
  <div class="finance-list-container">
    <PageHelp
      title="💰 财务管理"
      description="记录和管理场馆的收入和支出，包括会员办卡收入、私教课程收入、日常运营支出等。"
      :tips="['收入/支出记录支持分类统计', '可用于月底对账和利润分析']"
    />
    <!-- Tabs -->
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <el-tab-pane label="收入记录" name="income" />
      <el-tab-pane label="支出记录" name="expense" />
    </el-tabs>

    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 280px"
          />
        </el-form-item>

        <el-form-item label="类别">
          <el-select
            v-model="searchForm.category"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="cat in categories"
              :key="cat"
              :label="cat"
              :value="cat"
            />
          </el-select>
        </el-form-item>

        <el-form-item v-if="activeTab === 'income'" label="会员">
          <el-select
            v-model="searchForm.memberId"
            placeholder="全部"
            clearable
            filterable
            style="width: 150px"
          >
            <el-option
              v-for="member in members"
              :key="member.id"
              :label="member.name"
              :value="member.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-input
            v-model="searchForm.search"
            placeholder="搜索描述/类别"
            clearable
            prefix-icon="Search"
            style="width: 200px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Data Table -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>{{ activeTab === 'income' ? '收入记录' : '支出记录' }}</h3>
        <el-button type="primary" @click="handleAdd">
          {{ activeTab === 'income' ? '新增收入' : '新增支出' }}
        </el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column
          prop="id"
          label="ID"
          width="80"
        />
        <el-table-column
          v-if="activeTab === 'income'"
          label="会员"
          width="120"
        >
          <template #default="{ row }">
            {{ row.member?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          prop="amount"
          label="金额"
          width="120"
        >
          <template #default="{ row }">
            ¥{{ Number(row.amount).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="paymentMethod"
          label="支付方式"
          width="120"
        >
          <template #default="{ row }">
            {{ row.paymentMethod || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          prop="category"
          label="类别"
          width="120"
        />
        <el-table-column
          prop="description"
          label="描述"
          min-width="200"
        />
        <el-table-column
          label="日期"
          width="180"
        >
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          width="120"
          fixed="right"
        >
          <template #default="{ row }">
            <el-button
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

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="activeTab === 'income' ? '新增收入' : '新增支出'"
      width="500px"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item
          v-if="activeTab === 'income'"
          label="会员"
          prop="memberId"
        >
          <el-select
            v-model="formData.memberId"
            placeholder="请选择会员"
            filterable
            clearable
            style="width: 100%"
          >
            <el-option
              v-for="member in members"
              :key="member.id"
              :label="member.name"
              :value="member.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="金额" prop="amount">
          <el-input-number
            v-model="formData.amount"
            :min="0.01"
            :precision="2"
            :step="100"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="支付方式" prop="paymentMethod">
          <el-select
            v-model="formData.paymentMethod"
            placeholder="请选择支付方式"
            clearable
            style="width: 100%"
          >
            <el-option label="现金" value="Cash" />
            <el-option label="支付宝" value="Alipay" />
            <el-option label="微信支付" value="WeChat Pay" />
            <el-option label="银行卡" value="Bank Card" />
            <el-option label="银行转账" value="Bank Transfer" />
          </el-select>
        </el-form-item>

        <el-form-item label="类别" prop="category">
          <el-select
            v-model="formData.category"
            placeholder="请选择类别"
            filterable
            allow-create
            clearable
            style="width: 100%"
          >
            <el-option
              v-for="cat in categories"
              :key="cat"
              :label="cat"
              :value="cat"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入描述"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, onMounted, reactive } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  getIncomeRecords,
  getExpenseRecords,
  createIncomeRecord,
  createExpenseRecord,
  deleteIncomeRecord,
  deleteExpenseRecord,
} from '@/api/finance.js';
import { getMembers } from '@/api/member.js';
import type {
  IncomeRecord,
  ExpenseRecord,
  GetFinanceRecordsParams,
} from '@/api/finance.js';
import type { Member } from '@/api/member.js';

const activeTab = ref<'income' | 'expense'>('income');
const loading = ref(false);
const tableData = ref<(IncomeRecord | ExpenseRecord)[]>([]);
const dialogVisible = ref(false);
const formRef = ref();

const searchForm = ref({
  dateRange: null as [string, string] | null,
  category: '',
  memberId: undefined as number | undefined,
  search: '',
});

const pagination = ref({
  page: 1,
  pageSize: 10,
  total: 0,
});

const formData = reactive({
  memberId: undefined as number | undefined,
  amount: 0,
  paymentMethod: '',
  category: '',
  description: '',
});

const formRules = {
  amount: [{ required: true, message: '请输入金额', trigger: 'blur' }],
};

const categories = ref<string[]>([]);
const members = ref<Member[]>([]);

// Methods
async function fetchData() {
  loading.value = true;
  try {
    const params: GetFinanceRecordsParams = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    };

    if (searchForm.value.search) {
      params.search = searchForm.value.search;
    }

    if (searchForm.value.category) {
      params.category = searchForm.value.category;
    }

    if (searchForm.value.memberId) {
      params.memberId = searchForm.value.memberId;
    }

    if (searchForm.value.dateRange) {
      params.startDate = searchForm.value.dateRange[0];
      params.endDate = searchForm.value.dateRange[1];
    }

    const response = activeTab.value === 'income'
      ? await getIncomeRecords(params)
      : await getExpenseRecords(params);

    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.value.total = response.data.total;
    }
  } catch (error) {
    console.error('Fetch data error:', error);
  } finally {
    loading.value = false;
  }
}

async function fetchMembers() {
  try {
    const response = await getMembers({ pageSize: 1000 });
    if (response.code === 200) {
      members.value = response.data.items || [];
    }
  } catch (error) {
    console.error('Fetch members error:', error);
  }
}

function handleTabChange() {
  pagination.value.page = 1;
  fetchData();
}

function handleSearch() {
  pagination.value.page = 1;
  fetchData();
}

function handleReset() {
  searchForm.value = {
    dateRange: null,
    category: '',
    memberId: undefined,
    search: '',
  };
  pagination.value.page = 1;
  fetchData();
}

function handleAdd() {
  formData.memberId = undefined;
  formData.amount = 0;
  formData.paymentMethod = '';
  formData.category = '';
  formData.description = '';
  dialogVisible.value = true;
}

async function handleSubmit() {
  try {
    await formRef.value?.validate();

    const data = {
      amount: formData.amount,
      paymentMethod: formData.paymentMethod,
      category: formData.category,
      description: formData.description,
    };

    let response;
    if (activeTab.value === 'income') {
      response = await createIncomeRecord({
        ...data,
        memberId: formData.memberId,
      });
    } else {
      response = await createExpenseRecord(data);
    }

    if (response.code === 201) {
      ElMessage.success('添加成功');
      dialogVisible.value = false;
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Submit error:', error);
    }
  }
}

async function handleDelete(row: IncomeRecord | ExpenseRecord) {
  try {
    await ElMessageBox.confirm(
      `确定要删除该记录吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    let response;
    if (activeTab.value === 'income') {
      response = await deleteIncomeRecord(row.id);
    } else {
      response = await deleteExpenseRecord(row.id);
    }

    if (response.code === 200) {
      ElMessage.success('删除成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete error:', error);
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

function formatDate(dateStr: string) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Lifecycle
onMounted(() => {
  fetchData();
  fetchMembers();
});
</script>

<style scoped>
.finance-list-container {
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
