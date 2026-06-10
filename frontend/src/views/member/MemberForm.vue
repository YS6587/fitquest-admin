<template>
  <div class="member-form-container">
    <PageHelp
      title="📝 会员表单"
      description="新增或编辑会员信息，包括姓名、手机号、性别、生日、会员卡类型等必填字段。"
      :tips="['手机号作为唯一标识，不可重复', '会员卡类型决定有效期和价格']"
    />
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>{{ isEdit ? '编辑会员' : '新增会员' }}</h3>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        style="max-width: 600px; margin: 0 auto"
      >
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>

        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="form.gender">
            <el-radio value="male">男</el-radio>
            <el-radio value="female">女</el-radio>
            <el-radio value="other">其他</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="生日" prop="birthday">
          <el-date-picker
            v-model="form.birthday"
            type="date"
            placeholder="请选择生日"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="会员卡类型" prop="memberCardTypeId">
          <el-select
            v-model="form.memberCardTypeId"
            placeholder="请选择会员卡类型"
            style="width: 100%"
          >
            <el-option
              v-for="type in cardTypes"
              :key="type.id"
              :label="type.name"
              :value="type.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="到期日期" prop="cardExpireDate">
          <el-date-picker
            v-model="form.cardExpireDate"
            type="date"
            placeholder="请选择到期日期"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="地址" prop="address">
          <el-input
            v-model="form.address"
            type="textarea"
            placeholder="请输入地址"
            :rows="3"
          />
        </el-form-item>

        <el-form-item label="状态" prop="status" v-if="isEdit">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="正常" value="active" />
            <el-option label="已过期" value="expired" />
            <el-option label="已冻结" value="frozen" />
          </el-select>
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
import { getMemberById, createMember, updateMember, getMemberCardTypes } from '@/api/member.js';
import type { Member, MemberCardType } from '@/api/member.js';

const route = useRoute();
const router = useRouter();
const formRef = ref<FormInstance>();

const isEdit = computed(() => !!route.params.id);
const loading = ref(false);
const cardTypes = ref<MemberCardType[]>([]);

const form = reactive({
  name: '',
  phone: '',
  gender: undefined as 'male' | 'female' | 'other' | undefined,
  birthday: undefined as Date | undefined,
  memberCardTypeId: undefined as number | undefined,
  cardExpireDate: undefined as Date | undefined,
  address: '',
  status: 'active' as 'active' | 'expired' | 'frozen',
});

const rules: FormRules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号', trigger: 'blur' },
  ],
  memberCardTypeId: [
    { required: true, message: '请选择会员卡类型', trigger: 'change' },
  ],
};

async function fetchCardTypes() {
  try {
    const response = await getMemberCardTypes();
    if (response.code === 200) {
      cardTypes.value = response.data;
    }
  } catch (error) {
    console.error('Fetch card types error:', error);
  }
}

async function fetchMember() {
  if (!isEdit.value) return;

  const id = parseInt(route.params.id as string, 10);
  try {
    const response = await getMemberById(id);
    if (response.code === 200) {
      const member = response.data;
      form.name = member.name;
      form.phone = member.phone;
      form.gender = member.gender;
      form.birthday = member.birthday ? new Date(member.birthday) : undefined;
      form.memberCardTypeId = member.memberCardTypeId;
      form.cardExpireDate = member.cardExpireDate ? new Date(member.cardExpireDate) : undefined;
      form.address = member.address || '';
      form.status = member.status;
    }
  } catch (error) {
    console.error('Fetch member error:', error);
  }
}

async function handleSubmit() {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    loading.value = true;

    if (isEdit.value) {
      const id = parseInt(route.params.id as string, 10);
      const response = await updateMember(id, {
        name: form.name,
        phone: form.phone,
        gender: form.gender,
        birthday: form.birthday?.toISOString().split('T')[0],
        memberCardTypeId: form.memberCardTypeId,
        cardExpireDate: form.cardExpireDate?.toISOString().split('T')[0],
        address: form.address,
        status: form.status,
      });

      if (response.code === 200) {
        ElMessage.success('更新成功');
        router.push(`/members/${id}`);
      }
    } else {
      const response = await createMember({
        name: form.name,
        phone: form.phone,
        gender: form.gender,
        birthday: form.birthday?.toISOString().split('T')[0],
        memberCardTypeId: form.memberCardTypeId,
        cardExpireDate: form.cardExpireDate?.toISOString().split('T')[0],
        address: form.address,
      });

      if (response.code === 200) {
        ElMessage.success('创建成功');
        router.push('/members');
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
  fetchCardTypes();
  if (isEdit.value) {
    fetchMember();
  }
});
</script>

<style scoped>
.member-form-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
}
</style>
