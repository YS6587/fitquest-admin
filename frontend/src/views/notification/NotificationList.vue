<template>
  <div class="notification-list">
    <div class="page-header">
      <h2>消息通知管理</h2>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        新增通知
      </el-button>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="通知标题">
          <el-input
            v-model="searchForm.search"
            placeholder="请输入通知标题"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="通知类型">
          <el-select
            v-model="searchForm.type"
            placeholder="请选择类型"
            clearable
            style="width: 120px"
          >
            <el-option label="系统" value="system" />
            <el-option label="营销" value="marketing" />
            <el-option label="提醒" value="reminder" />
            <el-option label="警告" value="alert" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="草稿" value="draft" />
            <el-option label="已调度" value="scheduled" />
            <el-option label="已发送" value="sent" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="通知标题" min-width="150" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)">
              {{ getTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="targetType" label="目标类型" width="100">
          <template #default="{ row }">
            {{ getTargetTypeText(row.targetType) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sendTime" label="发送时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.sendTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="sender" label="发送者" width="120">
          <template #default="{ row }">
            {{ row.sender?.username || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button 
              type="success" 
              size="small" 
              @click="handleSend(row)"
              :disabled="row.status === 'sent' || row.status === 'cancelled'"
            >
              <el-icon><Promotion /></el-icon>
              发送
            </el-button>
            <el-button 
              type="warning" 
              size="small" 
              @click="handleEdit(row)"
              :disabled="row.status === 'sent'"
            >
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button 
              type="danger" 
              size="small" 
              @click="handleDelete(row)"
            >
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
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

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="通知标题" prop="title">
          <el-input
            v-model="formData.title"
            placeholder="请输入通知标题"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="通知内容" prop="content">
          <el-input
            v-model="formData.content"
            type="textarea"
            placeholder="请输入通知内容"
            maxlength="2000"
            show-word-limit
            :rows="4"
          />
        </el-form-item>
        <el-form-item label="通知类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择通知类型">
            <el-option label="系统" value="system" />
            <el-option label="营销" value="marketing" />
            <el-option label="提醒" value="reminder" />
            <el-option label="警告" value="alert" />
          </el-select>
        </el-form-item>
        <el-form-item label="目标类型" prop="targetType">
          <el-select v-model="formData.targetType" placeholder="请选择目标类型" @change="handleTargetTypeChange">
            <el-option label="全部" value="all" />
            <el-option label="会员" value="member" />
            <el-option label="员工" value="staff" />
            <el-option label="角色" value="role" />
          </el-select>
        </el-form-item>
        <el-form-item 
          label="目标ID" 
          prop="targetId"
          v-if="formData.targetType !== 'all'"
        >
          <el-input-number
            v-model="formData.targetId"
            :min="1"
            placeholder="请输入目标ID"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="发送时间" prop="sendTime">
          <el-date-picker
            v-model="formData.sendTime"
            type="datetime"
            placeholder="请选择发送时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio value="draft">草稿</el-radio>
            <el-radio value="scheduled">已调度</el-radio>
            <el-radio value="sent">已发送</el-radio>
            <el-radio value="cancelled">已取消</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 查看对话框 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="通知详情"
      width="600px"
      @close="handleViewDialogClose"
    >
      <el-descriptions :column="1" border v-loading="viewLoading">
        <el-descriptions-item label="通知标题">{{ viewData?.title || '-' }}</el-descriptions-item>
        <el-descriptions-item label="通知内容">{{ viewData?.content || '-' }}</el-descriptions-item>
        <el-descriptions-item label="通知类型">
          <el-tag :type="getTypeTagType(viewData?.type)">
            {{ getTypeText(viewData?.type) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="目标类型">{{ getTargetTypeText(viewData?.targetType) }}</el-descriptions-item>
        <el-descriptions-item label="目标ID">{{ viewData?.targetId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(viewData?.status)">
            {{ getStatusText(viewData?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发送时间">{{ viewData?.sendTime ? formatDate(viewData.sendTime) : '-' }}</el-descriptions-item>
        <el-descriptions-item label="发送者">{{ viewData?.sender?.username || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ viewData?.createdAt ? formatDate(viewData.createdAt) : '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus, Search, Refresh, Edit, Delete, View, Promotion } from '@element-plus/icons-vue';
import {
  getNotifications,
  getNotificationById,
  createNotification,
  updateNotification,
  deleteNotification,
  sendNotification,
} from '../../api/notification.js';

// 响应式数据
const loading = ref(false);
const tableData = ref([]);
const dialogVisible = ref(false);
const dialogTitle = ref('新增通知');
const isEdit = ref(false);
const currentId = ref(null);
const viewDialogVisible = ref(false);
const viewLoading = ref(false);
const viewData = ref(null);

// 搜索表单
const searchForm = reactive({
  search: '',
  type: '',
  status: '',
});

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});

// 表单数据
const formData = reactive({
  title: '',
  content: '',
  type: 'system' as 'system' | 'marketing' | 'reminder' | 'alert',
  targetType: 'all' as 'all' | 'member' | 'staff' | 'role',
  targetId: undefined as number | undefined,
  sendTime: null as any,
  status: 'draft' as 'draft' | 'scheduled' | 'sent' | 'cancelled',
});

// 表单验证规则
const formRules = {
  title: [
    { required: true, message: '请输入通知标题', trigger: 'blur' },
    { min: 2, max: 200, message: '通知标题长度为2-200个字符', trigger: 'blur' },
  ],
  content: [
    { required: true, message: '请输入通知内容', trigger: 'blur' },
    { min: 10, message: '通知内容至少10个字符', trigger: 'blur' },
  ],
  type: [
    { required: true, message: '请选择通知类型', trigger: 'change' },
  ],
  targetType: [
    { required: true, message: '请选择目标类型', trigger: 'change' },
  ],
};

// 表单引用
const formRef = ref();

// 生命周期
onMounted(() => {
  loadData();
});

// 方法
const loadData = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      search: searchForm.search || undefined,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined,
    };
    const response = await getNotifications(params);
    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.total = response.data.total;
    }
  } catch (error) {
    ElMessage.error('加载数据失败');
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.page = 1;
  loadData();
};

const handleReset = () => {
  searchForm.search = '';
  searchForm.type = '';
  searchForm.status = '';
  pagination.page = 1;
  loadData();
};

const handleCreate = () => {
  isEdit.value = false;
  dialogTitle.value = '新增通知';
  resetForm();
  dialogVisible.value = true;
};

const handleEdit = (row) => {
  isEdit.value = true;
  dialogTitle.value = '编辑通知';
  currentId.value = row.id;
  Object.assign(formData, {
    title: row.title,
    content: row.content,
    type: row.type,
    targetType: row.targetType,
    targetId: row.targetId || undefined,
    sendTime: row.sendTime ? new Date(row.sendTime) : null,
    status: row.status,
  });
  dialogVisible.value = true;
};

const handleView = async (row) => {
  viewLoading.value = true;
  try {
    const response = await getNotificationById(row.id);
    if (response.code === 200) {
      viewData.value = response.data;
      viewDialogVisible.value = true;
    }
  } catch (error) {
    ElMessage.error('加载详情失败');
  } finally {
    viewLoading.value = false;
  }
};

const handleSend = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要发送通知"${row.title}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );
    
    const response = await sendNotification(row.id);
    if (response.code === 200) {
      ElMessage.success('发送成功');
      loadData();
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发送失败');
    }
  }
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除通知"${row.title}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );
    
    const response = await deleteNotification(row.id);
    if (response.code === 200) {
      ElMessage.success('删除成功');
      loadData();
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

const handleSubmit = async () => {
  try {
    await formRef.value.validate();
    
    const submitData = {
      title: formData.title,
      content: formData.content,
      type: formData.type,
      targetType: formData.targetType,
      targetId: formData.targetType !== 'all' ? formData.targetId : undefined,
      sendTime: formData.sendTime ? formData.sendTime.toISOString() : undefined,
      status: formData.status,
    };

    let response;
    if (isEdit.value) {
      response = await updateNotification(currentId.value, submitData);
    } else {
      response = await createNotification(submitData);
    }

    if (response.code === 200 || response.code === 201) {
      ElMessage.success(isEdit.value ? '更新成功' : '创建成功');
      dialogVisible.value = false;
      loadData();
    }
  } catch (error) {
    ElMessage.error('操作失败');
  }
};

const handleTargetTypeChange = () => {
  if (formData.targetType === 'all') {
    formData.targetId = undefined;
  }
};

const handleDialogClose = () => {
  resetForm();
};

const handleViewDialogClose = () => {
  viewData.value = null;
};

const resetForm = () => {
  Object.assign(formData, {
    title: '',
    content: '',
    type: 'system',
    targetType: 'all',
    targetId: undefined,
    sendTime: null,
    status: 'draft',
  });
  currentId.value = null;
  if (formRef.value) {
    formRef.value.resetFields();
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

const formatDate = (dateString: string) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleString('zh-CN');
};

const getTypeTagType = (type: string) => {
  const map: Record<string, string> = {
    system: 'info',
    marketing: 'success',
    reminder: 'warning',
    alert: 'danger',
  };
  return map[type] || 'info';
};

const getTypeText = (type: string) => {
  const map: Record<string, string> = {
    system: '系统',
    marketing: '营销',
    reminder: '提醒',
    alert: '警告',
  };
  return map[type] || type;
};

const getTargetTypeText = (targetType: string) => {
  const map: Record<string, string> = {
    all: '全部',
    member: '会员',
    staff: '员工',
    role: '角色',
  };
  return map[targetType] || targetType;
};

const getStatusTagType = (status: string) => {
  const map: Record<string, string> = {
    draft: 'info',
    scheduled: 'warning',
    sent: 'success',
    cancelled: 'danger',
  };
  return map[status] || 'info';
};

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    draft: '草稿',
    scheduled: '已调度',
    sent: '已发送',
    cancelled: '已取消',
  };
  return map[status] || status;
};
</script>

<style scoped>
.notification-list {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #303133;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>