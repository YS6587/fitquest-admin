<template>
  <div class="product-list-container">
    <PageHelp
      title="🛒 商品管理"
      description="管理小程序商店中的商品，共6大分类29个商品：现金红包、实物奖励、福利特权、业绩加成、效率道具、身份炫耀。"
      :tips="['道具类商品（业绩加成/效率道具）购买后自动生效', '现金红包和实物奖励需店长审核后发放']"
    />
    <!-- Search and Filters -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-input
            v-model="searchForm.search"
            placeholder="搜索商品名称"
            clearable
            prefix-icon="Search"
            style="width: 250px"
          />
        </el-form-item>

        <el-form-item label="分类">
          <el-select
            v-model="searchForm.category"
            placeholder="全部分类"
            clearable
            style="width: 150px"
          >
            <el-option label="💰 现金红包" value="cash" />
            <el-option label="🎁 实物奖励" value="gift" />
            <el-option label="🏖️ 福利特权" value="welfare" />
            <el-option label="📈 业绩加成" value="bonus" />
            <el-option label="⚡ 效率道具" value="boost" />
            <el-option label="👑 身份炫耀" value="vanity" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="searchForm.isActive"
            placeholder="全部状态"
            clearable
            style="width: 120px"
          >
            <el-option label="已上架" value="true" />
            <el-option label="已下架" value="false" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Product Table -->
    <el-card class="table-card">
      <div class="table-header">
        <h3>商品列表（能量币商店）</h3>
        <el-button type="primary" @click="handleAdd">新增商品</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        style="width: 100%"
      >
        <el-table-column prop="name" label="商品名称" width="180">
          <template #default="{ row }">
            <span>{{ row.icon }} {{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column label="价格" width="100">
          <template #default="{ row }">
            <span style="color: #f59e0b; font-weight: 700;">💰{{ row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column label="分类" width="120">
          <template #default="{ row }">
            <el-tag
              :type="categoryTagType(row.category)"
              size="small"
            >{{ categoryLabel(row.category) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="兑换详情" min-width="200">
          <template #default="{ row }">
            <span style="font-size: 13px; color: #666;">
              {{ parseRedeemDesc(row.redeemInfo) || row.description || '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.isActive ? 'success' : 'info'" size="small">
              {{ row.isActive ? '上架' : '下架' }}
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
import { getProducts, deleteProduct } from '@/api/product.js';
import type { Product, GetProductsParams } from '@/api/product.js';

const router = useRouter();

const loading = ref(false);
const tableData = ref<Product[]>([]);

const searchForm = ref({
  search: '',
  category: '',
  isActive: '',
});

const pagination = ref({
  page: 1,
  pageSize: 10,
  total: 0,
});

// 分类标签颜色映射
function categoryTagType(category: string): string {
  const map: Record<string, string> = {
    cash: 'danger',
    gift: 'success',
    welfare: '',
    bonus: 'warning',
    boost: 'warning',
    vanity: '',
  };
  return map[category] || 'info';
}

// 分类中文名
function categoryLabel(category: string): string {
  const map: Record<string, string> = {
    cash: '💰 现金红包',
    gift: '🎁 实物奖励',
    welfare: '🏖️ 福利特权',
    bonus: '📈 业绩加成',
    boost: '⚡ 效率道具',
    vanity: '👑 身份炫耀',
  };
  return map[category] || category || '-';
}

// 解析 redeem_info JSON 显示兑换描述
function parseRedeemDesc(redeemInfo?: string): string {
  if (!redeemInfo) return '';
  try {
    const info = JSON.parse(redeemInfo);
    return info.desc || info.item || '';
  } catch {
    return '';
  }
}

async function fetchData() {
  loading.value = true;
  try {
    const params: GetProductsParams = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
    };

    if (searchForm.value.search) {
      params.search = searchForm.value.search;
    }
    if (searchForm.value.category) {
      params.category = searchForm.value.category;
    }
    if (searchForm.value.isActive !== '') {
      params.isActive = searchForm.value.isActive;
    }

    const response = await getProducts(params);

    if (response.code === 200) {
      tableData.value = response.data.items;
      pagination.value.total = response.data.total;
    }
  } catch (error) {
    console.error('Fetch products error:', error);
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  pagination.value.page = 1;
  fetchData();
}

function handleReset() {
  searchForm.value = { search: '', category: '', isActive: '' };
  pagination.value.page = 1;
  fetchData();
}

function handleAdd() {
  router.push('/products/create');
}

function handleView(row: Product) {
  router.push(`/products/${row.id}`);
}

function handleEdit(row: Product) {
  router.push(`/products/${row.id}/edit`);
}

async function handleDelete(row: Product) {
  try {
    await ElMessageBox.confirm(
      `确定要删除商品"${row.name}"吗？`,
      '提示',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
    );

    const response = await deleteProduct(row.id);
    if (response.code === 200) {
      ElMessage.success('删除成功');
      fetchData();
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('Delete product error:', error);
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

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.product-list-container {
  padding: 20px;
}
.search-card { margin-bottom: 20px; }
.search-form { display: flex; flex-wrap: wrap; align-items: center; }
.table-card { margin-bottom: 20px; }
.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.table-header h3 { margin: 0; font-size: 18px; }
.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
