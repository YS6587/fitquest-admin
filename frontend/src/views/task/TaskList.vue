<template>
  <div class="task-list-container">
    <PageHelp
      title="🎯 任务管理"
      description="管理小程序端员工需要完成的日常任务、周常任务和里程碑任务。共23个预设任务，覆盖开店准备、接待服务、训练指导等场景。"
      :tips="['任务类型：daily(日常)/weekly(周常)/milestone(里程碑)', '验证方式决定任务完成的审核流程', '编辑任务ID前缀会自动生成']"
    />
    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="激活" value="active" />
            <el-option label="未激活" value="inactive" />
          </el-select>
        </el-form-item>

        <el-form-item label="验证方式">
          <el-select
            v-model="searchForm.verificationType"
            placeholder="全部"
            clearable
            style="width: 140px"
          >
            <el-option label="自主申报" value="self_report" />
            <el-option label="拍照上传" value="photo_upload" />
            <el-option label="通话记录" value="call_log" />
            <el-option label="客户确认" value="customer_confirm" />
            <el-option label="经理审批" value="manager_approve" />
            <el-option label="系统记录" value="system_record" />
            <el-option label="系统计算" value="system_calculation" />
            <el-option label="系统排名" value="system_ranking" />
          </el-select>
        </el-form-item>

        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="任务名称/描述"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>

        <el-form-item class="add-button">
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增任务
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Task Table -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
        empty-text="暂无任务数据"
      >
        <el-table-column label="#" width="70" align="center">
          <template #default="{ $index }">
            {{ (pagination.page - 1) * pagination.pageSize + $index + 1 }}
          </template>
        </el-table-column>
        <el-table-column label="图标" width="80" align="center">
          <template #default="{ row }">
            <span style="font-size: 24px">{{ row.icon || '📋' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="任务名称" prop="name" min-width="150" />
        <el-table-column label="难度" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="difficultyTagType(row.difficulty)">
              {{ difficultyText(row.difficulty) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="验证方式" width="110" align="center">
          <template #default="{ row }">
            <el-tag :type="verificationTagType(row.verificationType)">
              {{ row.verificationTypeText || verificationText(row.verificationType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="经验值" prop="xp" width="80" align="center" />
        <el-table-column label="能量币" prop="coins" width="90" align="center" />
        <el-table-column label="预计时间" prop="estimatedTime" width="120" align="center" />
        <el-table-column label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'">
              {{ row.status === 'active' ? '激活' : '未激活' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="180" align="center">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleView(row)">
              查看
            </el-button>
            <el-button link type="primary" size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">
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
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import { getTasks, deleteTask } from '@/api/task';

const router = useRouter();

// Data
const loading = ref(false);
const tableData = ref<any[]>([]);
const searchForm = reactive({
  status: '' as string,
  verificationType: '' as string,
  keyword: '',
});
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});

// Methods
const loadData = async () => {
  loading.value = true;
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
    };
    if (searchForm.status) params.status = searchForm.status;
    if (searchForm.verificationType) params.verificationType = searchForm.verificationType;
    if (searchForm.keyword) params.keyword = searchForm.keyword;

    const res = await getTasks(params);
    if (res.code === 200) {
      tableData.value = res.data.items || [];
      pagination.total = res.data.total || 0;
    }
  } catch (error: any) {
    ElMessage.error(error.message || '加载任务列表失败');
  } finally {
    loading.value = false;
  }
};

const difficultyTagType = (difficulty: number) => {
  return { 1: 'success', 2: 'info', 3: 'warning', 4: 'danger' }[difficulty] || 'info';
};

const difficultyText = (difficulty: number) => {
  return { 1: '简单', 2: '中等', 3: '困难', 4: '专家' }[difficulty] || '未知';
};

const verificationText = (type: string) => {
  const map: Record<string, string> = {
    self_report: '自主申报',
    photo_upload: '拍照上传',
    call_log: '通话记录',
    customer_confirm: '客户确认',
    manager_approve: '经理审批',
    system_record: '系统记录',
    system_calculation: '系统计算',
    system_ranking: '系统排名',
  };
  return map[type] || type || '自主申报';
};

const verificationTagType = (type: string) => {
  const map: Record<string, string> = {
    self_report: 'success',
    photo_upload: 'primary',
    call_log: 'info',
    customer_confirm: 'warning',
    manager_approve: 'danger',
    system_record: 'info',
    system_calculation: 'info',
    system_ranking: 'info',
  };
  return map[type] || 'info';
};

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleString('zh-CN', { hour12: false });
};

const handleSearch = () => {
  pagination.page = 1;
  loadData();
};

const handleReset = () => {
  searchForm.status = '';
  searchForm.verificationType = '';
  searchForm.keyword = '';
  pagination.page = 1;
  loadData();
};

const handleAdd = () => {
  router.push('/tasks/create');
};

const handleView = (row: any) => {
  router.push(`/tasks/${row.id}`);
};

const handleEdit = (row: any) => {
  router.push(`/tasks/${row.id}/edit`);
};

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除任务「${row.name}」吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const res = await deleteTask(row.id);
    if (res.code === 200) {
      ElMessage.success('删除成功');
      loadData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败');
    }
  }
};

const handleSizeChange = (val: number) => {
  pagination.pageSize = val;
  pagination.page = 1;
  loadData();
};

const handleCurrentChange = (val: number) => {
  pagination.page = val;
  loadData();
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.task-list-container {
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

.add-button {
  margin-left: auto;
}

.table-card {
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
