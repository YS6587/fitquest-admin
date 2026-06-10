<template>
  <el-container class="layout-container">
    <!-- Sidebar -->
    <el-aside width="240px" class="layout-sidebar">
      <div class="sidebar-header">
        <h1 class="sidebar-title">FitQuest</h1>
      </div>

      <el-menu
        :default-active="activeMenu"
        class="sidebar-menu"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        router
      >
        <!-- ====== 概览 ====== -->
        <el-menu-item index="/dashboard">
          <el-icon><Odometer /></el-icon>
          <span>仪表盘</span>
        </el-menu-item>

        <el-menu-item
          v-if="userStore.hasPermission('report:read')"
          index="/reports"
        >
          <el-icon><TrendCharts /></el-icon>
          <span>数据报表</span>
        </el-menu-item>

        <el-menu-item
          v-if="userStore.hasPermission('monitor:read')"
          index="/monitor"
        >
          <el-icon><Monitor /></el-icon>
          <span>运营监控</span>
        </el-menu-item>

        <!-- ====== 人员管理 ====== -->
        <el-sub-menu index="people-group">
          <template #title>
            <el-icon><Avatar /></el-icon>
            <span>人员管理</span>
          </template>

          <el-menu-item
            v-if="userStore.hasPermission('member:read')"
            index="/members"
          >
            <span>会员管理</span>
          </el-menu-item>

          <el-menu-item
            v-if="userStore.hasPermission('staff:read')"
            index="/staff"
          >
            <span>员工管理</span>
          </el-menu-item>

          <el-menu-item
            v-if="userStore.hasPermission('user:read')"
            index="/users"
          >
            <span>账号管理</span>
          </el-menu-item>

          <el-menu-item
            v-if="userStore.hasPermission('team:read')"
            index="/teams"
          >
            <span>团队管理</span>
          </el-menu-item>
        </el-sub-menu>

        <!-- ====== 课程与签到 ====== -->
        <el-sub-menu index="course-group">
          <template #title>
            <el-icon><Calendar /></el-icon>
            <span>课程与签到</span>
          </template>

          <el-menu-item
            v-if="userStore.hasPermission('course:read')"
            index="/courses"
          >
            <span>课程管理</span>
          </el-menu-item>

          <el-menu-item
            v-if="userStore.hasPermission('course:read')"
            index="/course-types"
          >
            <span>课程类型</span>
          </el-menu-item>

          <el-menu-item
            v-if="userStore.hasPermission('checkin:read')"
            index="/checkins"
          >
            <span>签到管理</span>
          </el-menu-item>

          <el-menu-item
            v-if="userStore.hasPermission('invitation:read')"
            index="/invitations"
          >
            <span>邀约管理</span>
          </el-menu-item>
        </el-sub-menu>

        <!-- ====== 会员配置 ====== -->
        <el-sub-menu index="config-group">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>会员配置</span>
          </template>

          <el-menu-item
            v-if="userStore.hasPermission('member:read')"
            index="/member-card-types"
          >
            <span>卡类型管理</span>
          </el-menu-item>

          <el-menu-item
            v-if="userStore.hasPermission('member:read')"
            index="/member-tags"
          >
            <span>标签管理</span>
          </el-menu-item>

          <el-menu-item
            v-if="userStore.hasPermission('member:read')"
            index="/member-expiry"
          >
            <span>续费提醒</span>
          </el-menu-item>

          <el-menu-item index="/gym-setting">
            <span>场馆设置</span>
          </el-menu-item>
        </el-sub-menu>

        <!-- ====== 游戏化运营 ====== -->
        <el-sub-menu index="gamification-group">
          <template #title>
            <el-icon><TrophyBase /></el-icon>
            <span>游戏化运营</span>
          </template>

          <el-menu-item
            v-if="userStore.hasPermission('task:read')"
            index="/tasks"
          >
            <span>任务管理</span>
          </el-menu-item>

          <el-menu-item
            v-if="userStore.hasPermission('achievement:read')"
            index="/achievements"
          >
            <span>成就管理</span>
          </el-menu-item>

          <el-menu-item
            v-if="userStore.hasPermission('product:read')"
            index="/products"
          >
            <span>商品管理</span>
          </el-menu-item>

          <el-menu-item
            v-if="userStore.hasPermission('product:read')"
            index="/redeems"
          >
            <span>兑换审核</span>
          </el-menu-item>
        </el-sub-menu>

        <!-- ====== 财务与设备 ====== -->
        <el-sub-menu index="finance-group">
          <template #title>
            <el-icon><Coin /></el-icon>
            <span>财务与设备</span>
          </template>

          <el-menu-item
            v-if="userStore.hasPermission('finance:read')"
            index="/finance"
          >
            <span>财务管理</span>
          </el-menu-item>

          <el-menu-item
            v-if="userStore.hasPermission('equipment:read')"
            index="/equipment"
          >
            <span>设备管理</span>
          </el-menu-item>
        </el-sub-menu>

        <!-- ====== 通知 ====== -->
        <el-menu-item
          v-if="userStore.hasPermission('notification:read')"
          index="/notifications"
        >
          <el-icon><Bell /></el-icon>
          <span>消息通知</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <!-- Main Content -->
    <el-container>
      <!-- Header -->
      <el-header class="layout-header">
        <div class="header-left">
          <h2 class="page-title">{{ currentRouteTitle }}</h2>
        </div>

        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <el-icon><User /></el-icon>
              {{ userStore.userName }}
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人信息</el-dropdown-item>
                <el-dropdown-item command="changePassword">修改密码</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- Content -->
      <el-main class="layout-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useUserStore } from '@/stores/user.js';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Odometer,
  Monitor,
  User,
  Calendar,
  Setting,
  TrendCharts,
  ArrowDown,
  Bell,
  Avatar,
  Coin,
  TrophyBase,
} from '@element-plus/icons-vue';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const activeMenu = computed(() => route.path);
const currentRouteTitle = computed(() => route.meta.title || 'FitQuest');

async function handleCommand(command: string) {
  switch (command) {
    case 'profile':
      router.push('/profile');
      break;

    case 'changePassword':
      ElMessage.info('修改密码功能开发中');
      break;

    case 'logout':
      try {
        await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        });

        userStore.logout();
        ElMessage.success('已退出登录');
      } catch (error) {
        // User cancelled
      }
      break;
  }
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.layout-sidebar {
  background-color: #304156;
  overflow-y: auto;
}

.sidebar-header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #263445;
}

.sidebar-title {
  color: white;
  font-size: 20px;
  font-weight: bold;
  margin: 0;
}

.sidebar-menu {
  border-right: none;
}

/* 子菜单分组标题样式 */
.sidebar-menu :deep(.el-sub-menu__title) {
  font-size: 14px;
  font-weight: 500;
}

/* 子菜单内 item 缩进 */
.sidebar-menu :deep(.el-sub-menu .el-menu-item) {
  padding-left: 56px !important;
}

/* 子菜单分组间留白 */
.sidebar-menu :deep(.el-sub-menu) {
  margin-top: 4px;
}

.layout-header {
  background-color: white;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.header-left {
  display: flex;
  align-items: center;
  padding-left: 16px;
}

.page-title {
  font-size: 18px;
  font-weight: 500;
  color: #303133;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  padding-right: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: #606266;
  font-size: 14px;
}

.user-info:hover {
  color: #409eff;
}

.layout-main {
  background-color: #f0f2f5;
  padding: 24px 32px;
  overflow-y: auto;
}
</style>
