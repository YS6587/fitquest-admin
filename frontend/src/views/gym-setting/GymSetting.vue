<template>
  <div class="gym-setting-container">
    <el-card v-loading="loading">
      <template #header>
        <div class="card-header">
          <h3>场馆设置</h3>
          <span class="card-tip">配置小程序登录页显示的场馆名称和 LOGO</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="setting-form"
      >
        <el-form-item label="场馆名称" prop="gymName">
          <el-input
            v-model="form.gymName"
            placeholder="请输入场馆名称，如：FitQuest 健身中心"
            size="large"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="LOGO 地址" prop="logoUrl">
          <el-input
            v-model="form.logoUrl"
            placeholder="请输入 LOGO 图片的 URL 地址"
            size="large"
            maxlength="500"
          />
          <div class="form-tip">建议使用正方形 PNG 图片，推荐尺寸 200x200 像素</div>
          <div v-if="form.logoUrl" class="logo-preview">
            <span class="preview-label">预览：</span>
            <img :src="form.logoUrl" class="preview-img" @error="onLogoError" />
          </div>
        </el-form-item>

        <el-form-item label="联系电话">
          <el-input
            v-model="form.contactPhone"
            placeholder="请输入场馆联系电话"
            size="large"
            maxlength="20"
          />
        </el-form-item>

        <el-form-item label="场馆地址">
          <el-input
            v-model="form.address"
            type="textarea"
            :rows="3"
            placeholder="请输入场馆地址"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="saving"
            @click="handleSave"
          >
            保存设置
          </el-button>
          <el-button size="large" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import PageHelp from '@/components/PageHelp.vue';
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { getGymSetting, saveGymSetting } from '@/api/gymSetting.js';

const formRef = ref<FormInstance>();
const loading = ref(false);
const saving = ref(false);
const logoError = ref(false);

const form = reactive({
  gymName: '',
  logoUrl: '',
  contactPhone: '',
  address: '',
});

const rules: FormRules = {
  gymName: [
    { required: true, message: '请输入场馆名称', trigger: 'blur' },
    { min: 1, max: 50, message: '场馆名称长度在 1 到 50 个字符', trigger: 'blur' },
  ],
  logoUrl: [
    { max: 500, message: 'LOGO 地址不能超过 500 个字符', trigger: 'blur' },
  ],
};

const originalForm = { ...form };

async function loadSetting() {
  loading.value = true;
  try {
    const res: any = await getGymSetting();
    if (res && res.code === 200 && res.data) {
      form.gymName = res.data.gymName || '';
      form.logoUrl = res.data.logoUrl || '';
      form.contactPhone = res.data.contactPhone || '';
      form.address = res.data.address || '';
      Object.assign(originalForm, form);
    }
  } catch (error: any) {
    ElMessage.error(error?.message || '加载场馆设置失败');
  } finally {
    loading.value = false;
  }
}

async function handleSave() {
  if (!formRef.value) return;

  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  saving.value = true;
  try {
    const res: any = await saveGymSetting({
      gymName: form.gymName.trim(),
      logoUrl: form.logoUrl.trim(),
      contactPhone: form.contactPhone.trim(),
      address: form.address.trim(),
    });
    if (res && res.code === 200) {
      ElMessage.success('场馆设置保存成功');
      Object.assign(originalForm, form);
    } else {
      ElMessage.error(res?.message || '保存失败');
    }
  } catch (error: any) {
    ElMessage.error(error?.message || '保存场馆设置失败');
  } finally {
    saving.value = false;
  }
}

function handleReset() {
  Object.assign(form, originalForm);
  formRef.value?.clearValidate();
}

function onLogoError() {
  logoError.value = true;
}

onMounted(() => {
  loadSetting();
});
</script>

<style scoped>
.gym-setting-container {
  max-width: 800px;
}

.card-header {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
}

.card-tip {
  font-size: 13px;
  color: #909399;
}

.setting-form {
  margin-top: 8px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
  line-height: 1.5;
}

.logo-preview {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.preview-label {
  font-size: 13px;
  color: #606266;
  flex-shrink: 0;
}

.preview-img {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  object-fit: contain;
  background: #f5f7fa;
}
</style>
