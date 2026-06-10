<template>
  <div class="member-tag-list">
    <div class="page-header">
      <h2>会员标签管理</h2>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        新建标签
      </el-button>
    </div>

    <!-- 功能说明 -->
    <el-alert
      title="功能说明"
      type="info"
      :closable="false"
      show-icon
      class="help-alert"
    >
      <template #default>
        <p>会员标签用于对会员进行分类管理，您可以创建不同颜色和名称的标签（如"VIP"、"健身达人"、"新会员"等），然后在会员管理中为会员添加标签，方便快速筛选和查找。</p>
      </template>
    </el-alert>

    <!-- 搜索筛选区域 -->
    <div class="filter-container">
      <el-form :inline="true" :model="queryParams" class="filter-form">
        <el-form-item label="标签名称">
          <el-input
            v-model="queryParams.search"
            placeholder="请输入标签名称"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
            <el-option label="启用" value="active" />
            <el-option label="停用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 标签列表 -->
    <div class="table-container">
      <el-table
        v-loading="loading"
        :data="tagList"
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="标签名称" min-width="120" />
        <el-table-column prop="color" label="颜色" width="100">
          <template #default="{ row }">
            <div class="color-display">
              <div class="color-box" :style="{ backgroundColor: row.color }"></div>
              <span>{{ row.color }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'">
              {{ row.status === 'active' ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.page"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 创建/编辑标签对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="80px"
      >
        <el-form-item label="标签名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入标签名称" />
        </el-form-item>
        <el-form-item label="标签颜色" prop="color">
          <el-color-picker v-model="formData.color" />
          <span class="color-value">{{ formData.color }}</span>
        </el-form-item>
        <el-form-item label="标签描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            placeholder="请输入标签描述"
            :rows="3"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">停用</el-radio>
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
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus, Search, Refresh, Edit, Delete } from '@element-plus/icons-vue';
import {
  getMemberTags,
  createMemberTag,
  updateMemberTag,
  deleteMemberTag,
  type MemberTag,
  type MemberTagQuery,
  type CreateMemberTagDTO,
} from '@/api/memberTag';

// 查询参数
const queryParams = reactive<MemberTagQuery>({
  page: 1,
  pageSize: 10,
  search: '',
  status: '',
});

// 标签列表数据
const tagList = ref<MemberTag[]>([]);
const total = ref(0);
const loading = ref(false);

// 对话框相关
const dialogVisible = ref(false);
const dialogTitle = ref('');
const isEdit = ref(false);
const currentTagId = ref<number | null>(null);

// 表单数据
const formData = reactive<CreateMemberTagDTO & { status: string }>({
  name: '',
  color: '#409EFF',
  description: '',
  status: 'active',
});

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入标签名称', trigger: 'blur' },
    { min: 2, max: 50, message: '标签名称长度在 2 到 50 个字符', trigger: 'blur' },
  ],
  color: [
    { required: true, message: '请选择标签颜色', trigger: 'change' },
  ],
};

// 获取标签列表
const fetchTagList = async () => {
  loading.value = true;
  try {
    const response = await getMemberTags(queryParams);
    if (response.code === 200) {
      tagList.value = response.data.items;
      total.value = response.data.total;
    } else {
      ElMessage.error(response.message || '获取标签列表失败');
    }
  } catch (error) {
    console.error('获取标签列表失败:', error);
    ElMessage.error('获取标签列表失败');
  } finally {
    loading.value = false;
  }
};

// 搜索
const handleQuery = () => {
  queryParams.page = 1;
  fetchTagList();
};

// 重置
const handleReset = () => {
  queryParams.search = '';
  queryParams.status = '';
  queryParams.page = 1;
  fetchTagList();
};

// 新建标签
const handleCreate = () => {
  dialogTitle.value = '新建标签';
  isEdit.value = false;
  currentTagId.value = null;
  resetForm();
  dialogVisible.value = true;
};

// 编辑标签
const handleEdit = (row: MemberTag) => {
  dialogTitle.value = '编辑标签';
  isEdit.value = true;
  currentTagId.value = row.id;
  
  // 填充表单数据
  formData.name = row.name;
  formData.color = row.color;
  formData.description = row.description || '';
  formData.status = row.status;
  
  dialogVisible.value = true;
};

// 删除标签
const handleDelete = (row: MemberTag) => {
  ElMessageBox.confirm(
    `确定要删除标签 "${row.name}" 吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(async () => {
    try {
      const response = await deleteMemberTag(row.id);
      if (response.code === 200) {
        ElMessage.success('删除成功');
        fetchTagList();
      } else {
        ElMessage.error(response.message || '删除失败');
      }
    } catch (error) {
      console.error('删除标签失败:', error);
      ElMessage.error('删除失败');
    }
  }).catch(() => {
    // 用户取消操作
  });
};

// 提交表单
const handleSubmit = async () => {
  try {
    if (isEdit.value && currentTagId.value) {
      // 更新标签
      const response = await updateMemberTag(currentTagId.value, formData);
      if (response.code === 200) {
        ElMessage.success('更新成功');
        dialogVisible.value = false;
        fetchTagList();
      } else {
        ElMessage.error(response.message || '更新失败');
      }
    } else {
      // 创建标签
      const response = await createMemberTag(formData);
      if (response.code === 200) {
        ElMessage.success('创建成功');
        dialogVisible.value = false;
        fetchTagList();
      } else {
        ElMessage.error(response.message || '创建失败');
      }
    }
  } catch (error) {
    console.error('提交表单失败:', error);
    ElMessage.error('操作失败');
  }
};

// 重置表单
const resetForm = () => {
  formData.name = '';
  formData.color = '#409EFF';
  formData.description = '';
  formData.status = 'active';
};

// 对话框关闭
const handleDialogClose = () => {
  resetForm();
};

// 分页大小改变
const handleSizeChange = (val: number) => {
  queryParams.pageSize = val;
  fetchTagList();
};

// 当前页改变
const handleCurrentChange = (val: number) => {
  queryParams.page = val;
  fetchTagList();
};

// 格式化日期时间
const formatDateTime = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN');
};

// 初始化
onMounted(() => {
  fetchTagList();
});
</script>

<style scoped>
.member-tag-list {
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  color: #303133;
}

.help-alert {
  margin-bottom: 20px;
}

.help-alert p {
  margin: 0;
  line-height: 1.6;
  color: #606266;
}

.filter-container {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.filter-form {
  margin-bottom: 0;
}

.table-container {
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.color-display {
  display: flex;
  align-items: center;
}

.color-box {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  margin-right: 8px;
  border: 1px solid #dcdfe6;
}

.color-value {
  font-size: 12px;
  color: #909399;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
