<template>
  <div class="page-help" v-if="visible">
    <el-alert :title="title" :description="description" type="info" show-icon :closable="true" @close="hide" />
    <template v-if="tips && tips.length > 0">
      <div class="help-tips">
        <div v-for="(tip, i) in tips" :key="i" class="help-tip-item">
          <el-icon class="tip-icon"><InfoFilled /></el-icon>
          <span>{{ tip }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { InfoFilled } from '@element-plus/icons-vue';

defineProps<{
  title: string;
  description: string;
  tips?: string[];
}>();

const visible = ref(true);

function hide() {
  visible.value = false;
}
</script>

<style scoped>
.page-help {
  margin-bottom: 16px;
}

.help-tips {
  margin-top: 12px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 6px;
  border-left: 3px solid #409eff;
}

.help-tip-item {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 4px 0;
  font-size: 13px;
  color: #606266;
  line-height: 1.6;
}

.tip-icon {
  color: #409eff;
  margin-top: 2px;
  flex-shrink: 0;
}
</style>
