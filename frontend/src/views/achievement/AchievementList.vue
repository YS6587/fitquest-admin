<template>
  <div class="achievement-list-container">
    <PageHelp
      title="🏆 成就管理"
      description="管理员工成就系统，共25个预设成就，覆盖里程碑、登录、邀约、训练、销售等多个维度。"
      :tips="['条件类型决定成就的解锁方式', '成就解锁后员工获得经验值和能量币奖励']"
    />
    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-input
            v-model="searchForm.search"
            placeholder="搜索成就名称"
            clearable
            prefix-icon="Search"
            style="width: 250px"
          />
        </el-form-item>

        <el-form-item label="条件类型">
          <el-select
            v-model="searchForm.conditionType"
            placeholder="全部类型"
            clearable
            style="width: 150px"
          >
            <el-option label="每日签到" value="daily_checkin" />
            <el-option label="累计签到" value="total_checkin" />
            <el-option label="邀请好友" value="referral" />
            <el-option label="等级提升" value="level_up" />
            <el-option label="连续天数" value="consecutive_days" />
            <el-option label="任务完成" value="task_complete" />
            <el-option label="经验值达到" value="xp_reached" />
            <el-option label="使用设备" value="equipment_used" />
            <el-option label="首次完成任务" value="complete_first_task" />
            <el-option label="连续完成任务" value="consecutive_tasks" />
            <el-option label="累计完成任务" value="total_tasks" />
            <el-option label="累计登录天数" value="login_days" />
            <el-option label="邀请好友数量" value="invitation_count" />
            <el-option label="训练次数" value="training_count" />
            <el-option label="销售次数" value="sale_count" />
            <el-option label="团队任务" value="team_tasks" />
            <el-option label="声望值" value="reputation" />
            <el-option label="每日全部完成" value="daily_all_complete" />
            <el-option label="每周完美达成" value="weekly_perfect" />
            <el-option label="无投诉天数" value="no_complaint_days" />
            <el-option label="勇者等级" value="player_level" />
            <el-option label="早起打卡" value="early_bird" />
            <el-option label="夜猫子打卡" value="night_owl" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="searchForm.isActive"
            placeholder="全部状态"
            clearable
            style="width: 120px"
          >
            <el-option label="已启用" value="true" />
            <el-option label="已禁用" value="false" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Achievement Table -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>成就列表</h3>
        <el-button type="primary" @click="handleAdd">新增成就</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column prop="name" label="成就名称" width="200" />
        <el-table-column label="图标" width="80" align="center">
          <template #default="{ row }">
            <span style="font-size: 24px">{{ row.icon || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="条件类型" width="120">
          <template #default="{ row }">
            {{ getConditionTypeLabel(row.conditionType) }}
          </template>
        </el-table-column>
        <el-table-column label="条件值" width="100" align="center">
          <template #default="{ row }">
            {{ row.conditionValue }}
          </template>
        </el-table-column>
        <el-table-column label="XP奖励" width="100" align="center">
          <template #default="{ row }">
            {{ row.xpReward || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="金币奖励" width="100" align="center">
          <template #default="{ row }">
            {{ row.coinReward || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isActive ? 'success' : 'info'">
              {{ row.isActive ? '已启用' : '已禁用' }}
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
import { getAchievements, deleteAchievement } from '@/api/achievement.js';
import type { Achievement, GetAchievementsParams } from '@/api/achievement.js';

const router = useRouter();

// Reactive data
const loading = ref(false);
const tableData = ref<Achievement[]>([]);

const searchForm = ref({
  search: '',
  conditionType: '',
  isActive: '',
});

const pagination = ref({
  page: 1,
  pageSize: 10,
  total: 0,
});

// Condition type labels
const conditionTypeLabels: Record<string, string> = {
  daily_checkin: '每日签到',
  total_checkin: '累计签到',
  referral: '邀请好友',
  level_up: '等级提升',
  consecutive_days: '连续天数',
  task_complete: '任务完成',
  xp_reached: '经验值达到',
  equipment_used: '使用设备',
  complete_first_task: '首次完成任务',
  consecutive_tasks: '连续完成任务',
  total_tasks: '累计完成任务',
  login_days: '累计登录天数',
  invitation_count: '邀请好友数量',
  training_count: '训练次数',
  sale_count: '销售次数',
  team_tasks: '团队任务',
  reputation: '声望值',
  daily_all_complete: '每日全部完成',
  weekly_perfect: '每周完美达成',
  no_complaint_days: '无投诉天数',
  player_level: '勇者等级',
  early_bird: '早起打卡',
  night_owl: '夜猫子打卡',
};

function getConditionTypeLabel(type: string): string {
  return conditionTypeLabels[type] || type;
}

// Methods
async function fetchData() {
  loading.value = true;
  try {
    const params: GetAchievementsParams = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    };

    if (searchForm.value.search) {
      params.search = searchForm.value.search;
    }

    if (searchForm.value.conditionType) {
      params.conditionType = searchForm.value.conditionType;
    }

    if (searchForm.value.isActive !== '') {
      params.isActive = searchForm.value.isActive;
    }

    const response = await getAchievements(params);

    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.value.total = response.data.total;
    }
  } catch (error) {
    console.error('Fetch achievements error:', error);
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
    conditionType: '',
    isActive: '',
  };
  pagination.value.page = 1;
  fetchData();
}

function handleAdd() {
  router.push('/achievements/create');
}

function handleView(row: Achievement) {
  router.push(`/achievements/${row.id}`);
}

function handleEdit(row: Achievement) {
  router.push(`/achievements/${row.id}/edit`);
}

async function handleDelete(row: Achievement) {
  try {
    await ElMessageBox.confirm(
      `确定要删除成就"${row.name}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await deleteAchievement(row.id);

    if (response.code === 200) {
      ElMessage.success('删除成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete achievement error:', error);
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

// Lifecycle
onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.achievement-list-container {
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
