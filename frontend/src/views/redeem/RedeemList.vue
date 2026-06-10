<template>
  <div class="redeem-container">
    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stats-row" v-if="stats">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card stat-pending">
          <div class="stat-value">{{ todayStats?.pending || 0 }}</div>
          <div class="stat-label">待审核</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card stat-approved">
          <div class="stat-value">{{ todayStats?.approved || 0 }}</div>
          <div class="stat-label">今日已通过</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card stat-rejected">
          <div class="stat-value">{{ todayStats?.rejected || 0 }}</div>
          <div class="stat-label">今日已拒绝</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card stat-coins">
          <div class="stat-value">💰{{ todayStats?.total_coins || 0 }}</div>
          <div class="stat-label">今日消耗能量币</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 130px">
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>

        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="全部分类" clearable style="width: 140px">
            <el-option label="💰 现金红包" value="cash" />
            <el-option label="🎁 实物奖励" value="gift" />
            <el-option label="🏖️ 福利特权" value="welfare" />
            <el-option label="📈 业绩加成" value="bonus" />
            <el-option label="👑 身份炫耀" value="vanity" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 兑换审核列表 -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>兑换审核列表</h3>
        <el-button type="primary" @click="handleRefresh" :loading="loading">刷新</el-button>
      </div>

      <el-table v-loading="loading" :data="tableData" border style="width: 100%">
        <el-table-column label="员工" width="140">
          <template #default="{ row }">
            <div class="user-cell">
              <span class="user-name">{{ row.userName || '未知' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="兑换商品" width="180">
          <template #default="{ row }">
            <span>{{ row.productIcon || '' }} {{ row.productName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="分类" width="110">
          <template #default="{ row }">
            <el-tag :type="categoryTagType(row.category)" size="small">
              {{ categoryLabel(row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="兑换详情" min-width="180">
          <template #default="{ row }">
            <span style="font-size: 13px; color: #666;">
              {{ row.redeemInfo?.desc || row.redeemInfo?.item || '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="消耗能量币" width="110">
          <template #default="{ row }">
            <span style="color: #f59e0b; font-weight: 700;">💰{{ row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column label="申请时间" width="150">
          <template #default="{ row }">
            {{ formatTime(row.createdAt || row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" size="small">
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <template v-if="row.status === 'pending'">
              <el-button link type="success" @click="handleApprove(row)">通过</el-button>
              <el-button link type="danger" @click="handleReject(row)">拒绝</el-button>
            </template>
            <template v-else>
              <span style="font-size: 12px; color: #999;">
                {{ row.reviewNote || (row.status === 'approved' ? '已发放' : '已拒绝') }}
              </span>
            </template>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 拒绝原因对话框 -->
    <el-dialog v-model="rejectDialog.visible" title="拒绝兑换申请" width="450px">
      <el-form>
        <el-form-item label="拒绝原因" required>
          <el-input
            v-model="rejectDialog.note"
            type="textarea"
            :rows="3"
            placeholder="请填写拒绝原因（员工将看到此原因）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialog.visible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject" :loading="rejectDialog.loading">
          确认拒绝
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getRedeemList, reviewRedeem, getRedeemStats } from '@/api/redeem.js';
import type { RedeemRecord, GetRedeemsParams } from '@/api/redeem.js';

const loading = ref(false);
const tableData = ref<RedeemRecord[]>([]);
const stats = ref<any>(null);
const todayStats = ref<any>({});

const searchForm = ref({
  status: 'pending',
  category: '',
});

const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0,
});

const rejectDialog = reactive({
  visible: false,
  note: '',
  loading: false,
  currentRow: null as RedeemRecord | null,
});

function categoryTagType(category: string): string {
  const map: Record<string, string> = {
    cash: 'danger', gift: 'success', welfare: '', bonus: 'warning', boost: 'warning', vanity: '',
  };
  return map[category] || 'info';
}

function categoryLabel(category: string): string {
  const map: Record<string, string> = {
    cash: '💰 现金', gift: '🎁 实物', welfare: '🏖️ 福利', bonus: '📈 业绩', boost: '⚡ 道具', vanity: '👑 身份',
  };
  return map[category] || category;
}

function statusTagType(status: string): string {
  const map: Record<string, string> = {
    pending: 'warning', approved: 'success', rejected: 'danger', auto_completed: '',
  };
  return map[status] || 'info';
}

function statusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: '待审核', approved: '已通过', rejected: '已拒绝', auto_completed: '已生效',
  };
  return map[status] || status;
}

function formatTime(timeStr?: string): string {
  if (!timeStr) return '-';
  const d = new Date(timeStr);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${month}-${day} ${hours}:${minutes}`;
}

async function fetchData() {
  loading.value = true;
  try {
    const params: GetRedeemsParams = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    };
    if (searchForm.value.status) params.status = searchForm.value.status;
    if (searchForm.value.category) params.category = searchForm.value.category;

    const response = await getRedeemList(params);
    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.value.total = response.data.total;
    }
  } catch (error) {
    console.error('获取兑换列表失败:', error);
  } finally {
    loading.value = false;
  }
}

async function fetchStats() {
  try {
    const response = await getRedeemStats();
    if (response.code === 200) {
      stats.value = response.data.stats;
      todayStats.value = response.data.todayStats || {};
    }
  } catch (error) {
    console.error('获取统计失败:', error);
  }
}

function handleSearch() {
  pagination.value.page = 1;
  fetchData();
}

function handleReset() {
  searchForm.value = { status: 'pending', category: '' };
  pagination.value.page = 1;
  fetchData();
}

function handleRefresh() {
  fetchData();
  fetchStats();
}

async function handleApprove(row: RedeemRecord) {
  try {
    await ElMessageBox.confirm(
      `确定通过「${row.userName}」的「${row.productName}」兑换申请吗？`,
      '确认通过',
      { confirmButtonText: '确定通过', cancelButtonText: '取消', type: 'success' }
    );

    const response = await reviewRedeem({ redeemId: row.id, action: 'approved' });
    if (response.code === 200) {
      ElMessage.success('已通过兑换申请');
      fetchData();
      fetchStats();
    } else {
      ElMessage.error(response.message || '操作失败');
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('审核失败:', error);
    }
  }
}

function handleReject(row: RedeemRecord) {
  rejectDialog.currentRow = row;
  rejectDialog.note = '';
  rejectDialog.visible = true;
}

async function confirmReject() {
  if (!rejectDialog.note.trim()) {
    ElMessage.warning('请填写拒绝原因');
    return;
  }
  if (!rejectDialog.currentRow) return;

  rejectDialog.loading = true;
  try {
    const response = await reviewRedeem({
      redeemId: rejectDialog.currentRow.id,
      action: 'rejected',
      note: rejectDialog.note,
    });
    if (response.code === 200) {
      ElMessage.success('已拒绝兑换申请，能量币已退还');
      rejectDialog.visible = false;
      fetchData();
      fetchStats();
    } else {
      ElMessage.error(response.message || '操作失败');
    }
  } catch (error) {
    console.error('拒绝失败:', error);
  } finally {
    rejectDialog.loading = false;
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

onMounted(() => {
  fetchData();
  fetchStats();
});
</script>

<style scoped>
.redeem-container { padding: 20px; }
.stats-row { margin-bottom: 16px; }
.stat-card { text-align: center; }
.stat-value { font-size: 28px; font-weight: 700; color: #333; }
.stat-label { font-size: 13px; color: #999; margin-top: 4px; }
.stat-pending .stat-value { color: #e6a23c; }
.stat-approved .stat-value { color: #67c23a; }
.stat-rejected .stat-value { color: #f56c6c; }
.stat-coins .stat-value { font-size: 22px; color: #f59e0b; }

.search-card { margin-bottom: 16px; }
.search-form { display: flex; flex-wrap: wrap; align-items: center; }

.table-card { margin-bottom: 20px; }
.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.table-header h3 { margin: 0; font-size: 18px; }

.user-cell { display: flex; align-items: center; gap: 8px; }
.user-name { font-size: 14px; color: #333; font-weight: 500; }

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
