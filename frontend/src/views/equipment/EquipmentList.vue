<template>
  <div class="equipment-list-container">
    <PageHelp
      title="🏋️ 设备管理"
      description="管理场馆内的健身设备，记录设备名称、型号、购买日期、维护记录等。"
      :tips="['设备状态：正常/维修中/已报废', '维护记录自动关联设备']"
    />
    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-input
            v-model="searchForm.search"
            placeholder="搜索名称/序列号/位置"
            clearable
            prefix-icon="Search"
            style="width: 250px"
          />
        </el-form-item>

        <el-form-item label="类型">
          <el-select
            v-model="searchForm.type"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option label="有氧设备" value="cardio" />
            <el-option label="力量设备" value="strength" />
            <el-option label="配件" value="accessory" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="正常使用" value="active" />
            <el-option label="维修中" value="maintenance" />
            <el-option label="已退役" value="retired" />
          </el-select>
        </el-form-item>

        <el-form-item label="位置">
          <el-input
            v-model="searchForm.location"
            placeholder="搜索位置"
            clearable
            style="width: 150px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Equipment Table -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>设备列表</h3>
        <el-button type="primary" @click="handleAdd">新增设备</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column prop="name" label="设备名称" width="150" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            {{ getTypeText(row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="serialNumber" label="序列号" width="150" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="位置" width="150" />
        <el-table-column label="购买日期" width="120">
          <template #default="{ row }">
            {{ row.purchaseDate || '-' }}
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
            <el-button link type="warning" @click="handleMaintenance(row)">
              维护记录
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
import { getEquipmentList, deleteEquipment } from '@/api/equipment.js';
import type { Equipment, GetEquipmentParams } from '@/api/equipment.js';

const router = useRouter();

// Reactive data
const loading = ref(false);
const tableData = ref<Equipment[]>([]);

const searchForm = ref({
  search: '',
  type: '',
  status: '',
  location: '',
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
    const params: GetEquipmentParams = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    };

    if (searchForm.value.search) {
      params.search = searchForm.value.search;
    }

    if (searchForm.value.type) {
      params.type = searchForm.value.type;
    }

    if (searchForm.value.status) {
      params.status = searchForm.value.status;
    }

    if (searchForm.value.location) {
      params.location = searchForm.value.location;
    }

    const response = await getEquipmentList(params);

    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.value.total = response.data.total;
    }
  } catch (error) {
    console.error('Fetch equipment error:', error);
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
    type: '',
    status: '',
    location: '',
  };
  pagination.value.page = 1;
  fetchData();
}

function handleAdd() {
  router.push('/equipment/create');
}

function handleView(row: Equipment) {
  router.push(`/equipment/${row.id}`);
}

function handleEdit(row: Equipment) {
  router.push(`/equipment/${row.id}/edit`);
}

function handleMaintenance(row: Equipment) {
  router.push(`/equipment/${row.id}`);
}

async function handleDelete(row: Equipment) {
  try {
    await ElMessageBox.confirm(
      `确定要删除设备"${row.name}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const response = await deleteEquipment(row.id);

    if (response.code === 200) {
      ElMessage.success('删除成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete equipment error:', error);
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

function getTypeText(type: string) {
  const map: Record<string, string> = {
    cardio: '有氧设备',
    strength: '力量设备',
    accessory: '配件',
  };
  return map[type] || type;
}

function getStatusTagType(status: string) {
  const map: Record<string, string> = {
    active: 'success',
    maintenance: 'warning',
    retired: 'danger',
  };
  return map[status] || 'info';
}

function getStatusText(status: string) {
  const map: Record<string, string> = {
    active: '正常使用',
    maintenance: '维修中',
    retired: '已退役',
  };
  return map[status] || status;
}

// Lifecycle
onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.equipment-list-container {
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
