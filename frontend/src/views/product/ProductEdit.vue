<template>
  <div class="product-form-container">
    <PageHelp
      title="📝 编辑商品"
      description="创建或编辑商品，设置名称、价格（能量币）、分类、兑换详情等。"
      :tips="['道具类分类无需审核，其他分类需审核', '兑换详情以JSON格式配置，会在兑换时展示给用户']"
    />
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>{{ isEdit ? '编辑商品' : '新增商品' }}</h3>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="110px"
        style="max-width: 700px; margin: 0 auto"
      >
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入商品名称" />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            placeholder="请输入商品描述（展示给员工看）"
            :rows="3"
          />
        </el-form-item>

        <el-form-item label="价格（能量币）" prop="price">
          <el-input-number
            v-model="form.price"
            :min="0"
            :step="10"
            placeholder="能量币价格"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="分类" prop="category">
          <el-select
            v-model="form.category"
            placeholder="请选择商品分类"
            style="width: 100%"
          >
            <el-option label="💰 现金红包（需审核）" value="cash" />
            <el-option label="🎁 实物奖励（需审核）" value="gift" />
            <el-option label="🏖️ 福利特权（需审核）" value="welfare" />
            <el-option label="📈 业绩加成（自动生效）" value="bonus" />
            <el-option label="⚡ 效率道具（即买即用）" value="boost" />
            <el-option label="👑 身份炫耀（需审核）" value="vanity" />
          </el-select>
          <div class="form-tip" v-if="form.category">
            <template v-if="form.category === 'boost' || form.category === 'bonus'">
              ✅ 该分类商品购买后自动生效，无需店长审核
            </template>
            <template v-else>
              ⚠️ 该分类商品购买后需店长审核，通过后发放
            </template>
          </div>
        </el-form-item>

        <el-form-item label="图标 Emoji" prop="icon">
          <el-input v-model="form.icon" placeholder="请输入emoji图标，如：🧧" maxlength="10" />
        </el-form-item>

        <el-form-item label="兑换详情" prop="redeemInfo">
          <el-input
            v-model="form.redeemInfo"
            type="textarea"
            placeholder='JSON格式，如：{"type":"cash","amount":5,"method":"wechat_redpacket","desc":"5元微信现金红包"}'
            :rows="4"
          />
          <div class="form-tip">
            填写兑换详情JSON，desc字段为展示给员工的说明文字
          </div>
        </el-form-item>

        <el-form-item label="是否上架" prop="isActive">
          <el-switch v-model="form.isActive" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="loading">
            提交
          </el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import { getProductById, createProduct, updateProduct } from '@/api/product.js';
import type { Product } from '@/api/product.js';

const route = useRoute();
const router = useRouter();
const formRef = ref<FormInstance>();

const isEdit = computed(() => !!route.params.id);
const loading = ref(false);

const form = reactive({
  name: '',
  description: '',
  price: 0,
  category: '',
  icon: '',
  redeemInfo: '',
  isActive: true,
});

const rules: FormRules = {
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }],
};

async function fetchProduct() {
  if (!isEdit.value) return;
  const id = route.params.id as string;
  try {
    const response = await getProductById(id);
    if (response.code === 200) {
      const product = response.data;
      form.name = product.name;
      form.description = product.description || '';
      form.price = product.price;
      form.category = product.category || '';
      form.icon = product.icon || '';
      form.redeemInfo = product.redeemInfo || '';
      form.isActive = product.isActive !== false;
    }
  } catch (error) {
    console.error('Fetch product error:', error);
  }
}

async function handleSubmit() {
  if (!formRef.value) return;
  try {
    await formRef.value.validate();
    loading.value = true;

    const payload = {
      name: form.name,
      description: form.description,
      price: form.price,
      category: form.category,
      icon: form.icon,
      redeemInfo: form.redeemInfo,
      isActive: form.isActive,
    };

    if (isEdit.value) {
      const id = route.params.id as string;
      const response = await updateProduct(id, payload);
      if (response.code === 200) {
        ElMessage.success('更新成功');
        router.push(`/products/${id}`);
      }
    } else {
      const response = await createProduct(payload);
      if (response.code === 200) {
        ElMessage.success('创建成功');
        router.push('/products');
      }
    }
  } catch (error: any) {
    console.error('Submit error:', error);
    if (error.response?.data?.message) {
      ElMessage.error(error.response.data.message);
    }
  } finally {
    loading.value = false;
  }
}

function handleBack() {
  router.back();
}

onMounted(() => {
  if (isEdit.value) {
    fetchProduct();
  }
});
</script>

<style scoped>
.product-form-container {
  padding: 20px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.card-header h3 { margin: 0; font-size: 18px; }
.form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}
</style>
