<template>
  <div class="course-form-container">
    <PageHelp
      title="📝 课程表单"
      description="新增或编辑课程，设置课程名称、类型、教练、上课时间、最大容量等信息。"
      :tips="['上课时间支持设置单次或重复课程', '最大容量达到后新会员将无法预约']"
    />
    <el-card>
      <template #header>
        <div class="card-header">
          <h3>{{ isEdit ? '编辑课程' : '新增课程' }}</h3>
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
        <el-form-item label="课程类型" prop="courseTypeId">
          <el-select
            v-model="form.courseTypeId"
            placeholder="请选择课程类型"
            style="width: 100%"
          >
            <el-option
              v-for="type in courseTypes"
              :key="type.id"
              :label="type.name"
              :value="type.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="教练ID" prop="coachId">
          <el-input
            v-model.number="form.coachId"
            placeholder="请输入教练ID"
            type="number"
          />
        </el-form-item>

        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="form.startTime"
            type="datetime"
            placeholder="请选择开始时间"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="form.endTime"
            type="datetime"
            placeholder="请选择结束时间"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="状态" prop="status" v-if="isEdit">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="已安排" value="scheduled" />
            <el-option label="进行中" value="ongoing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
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
import { getCourseById, createCourse, updateCourse, getCourseTypes } from '@/api/course.js';
import type { Course, CourseType } from '@/api/course.js';

const route = useRoute();
const router = useRouter();
const formRef = ref<FormInstance>();

const isEdit = computed(() => !!route.params.id);
const loading = ref(false);
const courseTypes = ref<CourseType[]>([]);

const form = reactive({
  courseTypeId: undefined as number | undefined,
  coachId: undefined as number | undefined,
  startTime: undefined as Date | undefined,
  endTime: undefined as Date | undefined,
  status: 'scheduled' as 'scheduled' | 'ongoing' | 'completed' | 'cancelled',
});

const rules: FormRules = {
  courseTypeId: [
    { required: true, message: '请选择课程类型', trigger: 'change' },
  ],
  coachId: [
    { required: true, message: '请输入教练ID', trigger: 'blur' },
  ],
  startTime: [
    { required: true, message: '请选择开始时间', trigger: 'change' },
  ],
  endTime: [
    { required: true, message: '请选择结束时间', trigger: 'change' },
  ],
};

async function fetchCourseTypes() {
  try {
    const response = await getCourseTypes();
    if (response.code === 200) {
      courseTypes.value = response.data;
    }
  } catch (error) {
    console.error('Fetch course types error:', error);
  }
}

async function fetchCourse() {
  if (!isEdit.value) return;

  const id = parseInt(route.params.id as string, 10);
  try {
    const response = await getCourseById(id);
    if (response.code === 200) {
      const course = response.data;
      form.courseTypeId = course.courseTypeId;
      form.coachId = course.coachId;
      form.startTime = new Date(course.startTime);
      form.endTime = new Date(course.endTime);
      form.status = course.status;
    }
  } catch (error) {
    console.error('Fetch course error:', error);
  }
}

async function handleSubmit() {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    loading.value = true;

    if (isEdit.value) {
      const id = parseInt(route.params.id as string, 10);
      const response = await updateCourse(id, {
        courseTypeId: form.courseTypeId,
        coachId: form.coachId,
        startTime: form.startTime?.toISOString(),
        endTime: form.endTime?.toISOString(),
        status: form.status,
      });

      if (response.code === 200) {
        ElMessage.success('更新成功');
        router.push(`/courses/${id}`);
      }
    } else {
      const response = await createCourse({
        courseTypeId: form.courseTypeId,
        coachId: form.coachId,
        startTime: form.startTime?.toISOString(),
        endTime: form.endTime?.toISOString(),
      });

      if (response.code === 200) {
        ElMessage.success('创建成功');
        router.push('/courses');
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
  fetchCourseTypes();
  if (isEdit.value) {
    fetchCourse();
  }
});
</script>

<style scoped>
.course-form-container {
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
