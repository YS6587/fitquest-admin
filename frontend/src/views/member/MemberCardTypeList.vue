<template>
  <div class="member-card-type-list">
    <div class="page-header">
      <h2>会员卡类型管理</h2>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        新增卡类型
      </el-button>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="卡类型名称">
          <el-input
            v-model="searchForm.search"
            placeholder="请输入卡类型名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="活跃" value="active" />
            <el-option label="停用" value="inactive" />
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
        <el-table-column prop="name" label="卡类型名称" min-width="120" />
        <el-table-column prop="durationDays" label="有效期(天)" width="100" />
        <el-table-column prop="price" label="价格(元)" width="100">
          <template #default="{ row }">
            ¥{{ row.price.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="150" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
              {{ row.status === 'active' ? '活跃' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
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
      width="500px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="卡类型名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入卡类型名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="有效期(天)" prop="durationDays">
          <el-input-number
            v-model="formData.durationDays"
            :min="1"
            :max="3650"
            placeholder="请输入有效期天数"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="价格(元)" prop="price">
          <el-input-number
            v-model="formData.price"
            :min="0"
            :precision="2"
            :step="0.01"
            placeholder="请输入价格"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            placeholder="请输入卡类型描述"
            maxlength="500"
            show-word-limit
            :rows="3"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio value="active">活跃</el-radio>
            <el-radio value="inactive">停用</el-radio>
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
  getMemberCardTypes,
  createMemberCardType,
  updateMemberCardType,
  deleteMemberCardType,
} from '../../api/memberCardType.js';

// 响应式数据
const loading = ref(false);
const tableData = ref([]);
const dialogVisible = ref(false);
const dialogTitle = ref('新增卡类型');
const isEdit = ref(false);
const currentId = ref(null);

// 搜索表单
const searchForm = reactive({
  search: '',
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
  name: '',
  durationDays: 30,
  price: 0,
  description: '',
  status: 'active' as 'active' | 'inactive',
});

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入卡类型名称', trigger: 'blur' },
    { min: 2, max: 100, message: '卡类型名称长度为2-100个字符', trigger: 'blur' },
  ],
  durationDays: [
    { required: true, message: '请输入有效期天数', trigger: 'blur' },
    { type: 'number', min: 1, message: '有效期天数必须大于0', trigger: 'blur' },
  ],
  price: [
    { required: true, message: '请输入价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格不能小于0', trigger: 'blur' },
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
      status: searchForm.status || undefined,
    };
    const response = await getMemberCardTypes(params);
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
  searchForm.status = '';
  pagination.page = 1;
  loadData();
};

const handleCreate = () => {
  isEdit.value = false;
  dialogTitle.value = '新增卡类型';
  resetForm();
  dialogVisible.value = true;
};

const handleEdit = (row) => {
  isEdit.value = true;
  dialogTitle.value = '编辑卡类型';
  currentId.value = row.id;
  Object.assign(formData, {
    name: row.name,
    durationDays: row.durationDays,
    price: parseFloat(row.price),
    description: row.description || '',
    status: row.status,
  });
  dialogVisible.value = true;
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除卡类型"${row.name}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );
    
    const response = await deleteMemberCardType(row.id);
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
      name: formData.name,
      durationDays: formData.durationDays,
      price: formData.price,
      description: formData.description || undefined,
      status: formData.status,
    };

    let response;
    if (isEdit.value) {
      response = await updateMemberCardType(currentId.value, submitData);
    } else {
      response = await createMemberCardType(submitData);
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

const handleDialogClose = () => {
  resetForm();
};

const resetForm = () => {
  Object.assign(formData, {
    name: '',
    durationDays: 30,
    price: 0,
    description: '',
    status: 'active',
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
</script>

<style scoped>
.member-card-type-list {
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