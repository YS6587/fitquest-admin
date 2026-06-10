import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { useUserStore } from '@/stores/user.js';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresAuth: false, title: '登录' },
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/Forbidden.vue'),
    meta: { requiresAuth: false, title: '无权限' },
  },
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '仪表盘' },
    children: [
      {
        path: '',
        name: 'DashboardHome',
        component: () => import('@/views/dashboard/Dashboard.vue'),
        meta: { title: '仪表盘', requiresAuth: true },
      },
    ],
  },
  // Profile route
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '个人信息' },
    children: [
      {
        path: '',
        name: 'ProfileHome',
        component: () => import('@/views/profile/Profile.vue'),
        meta: { title: '个人信息', requiresAuth: true },
      },
    ],
  },
  // Monitor routes
  {
    path: '/monitor',
    name: 'Monitor',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '监督面板' },
    children: [
      {
        path: '',
        name: 'MonitorHome',
        component: () => import('@/views/monitor/Monitor.vue'),
        meta: { title: '监督面板', requiresAuth: true, permission: 'monitor:read' },
      },
    ],
  },
  // Member management routes
  {
    path: '/members',
    name: 'MemberList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '会员管理' },
    children: [
      {
        path: '',
        name: 'MemberListPage',
        component: () => import('@/views/member/MemberList.vue'),
        meta: { title: '会员列表', requiresAuth: true, permission: 'member:read' },
      },
      {
        path: ':id',
        name: 'MemberDetail',
        component: () => import('@/views/member/MemberDetail.vue'),
        meta: { title: '会员详情', requiresAuth: true, permission: 'member:read' },
      },
      {
        path: 'create',
        name: 'MemberCreate',
        component: () => import('@/views/member/MemberForm.vue'),
        meta: { title: '新增会员', requiresAuth: true, permission: 'member:create' },
      },
      {
        path: ':id/edit',
        name: 'MemberEdit',
        component: () => import('@/views/member/MemberForm.vue'),
        meta: { title: '编辑会员', requiresAuth: true, permission: 'member:update' },
      },
    ],
  },
  // Member card type management routes
  {
    path: '/member-card-types',
    name: 'MemberCardTypeList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '会员卡类型管理' },
    children: [
      {
        path: '',
        name: 'MemberCardTypeListPage',
        component: () => import('@/views/member/MemberCardTypeList.vue'),
        meta: { title: '会员卡类型列表', requiresAuth: true, permission: 'member:read' },
      },
    ],
  },
  // Member expiry reminder routes
  {
    path: '/member-expiry',
    name: 'MemberExpiryList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '会员到期提醒' },
    children: [
      {
        path: '',
        name: 'MemberExpiryListPage',
        component: () => import('@/views/member/MemberExpiryList.vue'),
        meta: { title: '会员到期提醒', requiresAuth: true, permission: 'member:read' },
      },
    ],
  },
  // Member tag management routes
  {
    path: '/member-tags',
    name: 'MemberTagList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '会员标签管理' },
    children: [
      {
        path: '',
        name: 'MemberTagListPage',
        component: () => import('@/views/member/MemberTagList.vue'),
        meta: { title: '会员标签列表', requiresAuth: true, permission: 'member:read' },
      },
    ],
  },
  // Team management routes
  {
    path: '/teams',
    name: 'TeamList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '团队管理' },
    children: [
      {
        path: '',
        name: 'TeamListPage',
        component: () => import('@/views/team/TeamList.vue'),
        meta: { title: '团队列表', requiresAuth: true, permission: 'team:read' },
      },
      {
        path: 'create',
        name: 'TeamCreate',
        component: () => import('@/views/team/TeamEdit.vue'),
        meta: { title: '新增团队', requiresAuth: true, permission: 'team:create' },
      },
      {
        path: ':id/edit',
        name: 'TeamEdit',
        component: () => import('@/views/team/TeamEdit.vue'),
        meta: { title: '编辑团队', requiresAuth: true, permission: 'team:update' },
      },
    ],
  },
  // User management routes
  {
    path: '/users',
    name: 'UserList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '用户管理' },
    children: [
      {
        path: '',
        name: 'UserListPage',
        component: () => import('@/views/user/UserList.vue'),
        meta: { title: '用户列表', requiresAuth: true, permission: 'user:read' },
      },
      {
        path: 'create',
        name: 'UserCreate',
        component: () => import('@/views/user/UserEdit.vue'),
        meta: { title: '新增用户', requiresAuth: true, permission: 'user:create' },
      },
      {
        path: ':id/edit',
        name: 'UserEdit',
        component: () => import('@/views/user/UserEdit.vue'),
        meta: { title: '编辑用户', requiresAuth: true, permission: 'user:update' },
      },
    ],
  },
  // Course management routes
  {
    path: '/courses',
    name: 'CourseList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '课程管理' },
    children: [
      {
        path: '',
        name: 'CourseListPage',
        component: () => import('@/views/course/CourseList.vue'),
        meta: { title: '课程列表', requiresAuth: true, permission: 'course:read' },
      },
      {
        path: ':id',
        name: 'CourseDetail',
        component: () => import('@/views/course/CourseDetail.vue'),
        meta: { title: '课程详情', requiresAuth: true, permission: 'course:read' },
      },
      {
        path: 'create',
        name: 'CourseCreate',
        component: () => import('@/views/course/CourseForm.vue'),
        meta: { title: '新增课程', requiresAuth: true, permission: 'course:create' },
      },
      {
        path: ':id/edit',
        name: 'CourseEdit',
        component: () => import('@/views/course/CourseForm.vue'),
        meta: { title: '编辑课程', requiresAuth: true, permission: 'course:update' },
      },
    ],
  },
  // Course type management routes
  {
    path: '/course-types',
    name: 'CourseTypeList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '课程类型管理' },
    children: [
      {
        path: '',
        name: 'CourseTypeListPage',
        component: () => import('@/views/course/CourseTypeList.vue'),
        meta: { title: '课程类型列表', requiresAuth: true, permission: 'course:read' },
      },
    ],
  },
  // Staff management routes
  {
    path: '/staff',
    name: 'StaffList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '员工管理' },
    children: [
      {
        path: '',
        name: 'StaffListPage',
        component: () => import('@/views/staff/StaffList.vue'),
        meta: { title: '员工列表', requiresAuth: true, permission: 'staff:read' },
      },
      {
        path: ':id',
        name: 'StaffDetail',
        component: () => import('@/views/staff/StaffDetail.vue'),
        meta: { title: '员工详情', requiresAuth: true, permission: 'staff:read' },
      },
      {
        path: 'create',
        name: 'StaffCreate',
        component: () => import('@/views/staff/StaffForm.vue'),
        meta: { title: '新增员工', requiresAuth: true, permission: 'staff:create' },
      },
      {
        path: ':id/edit',
        name: 'StaffEdit',
        component: () => import('@/views/staff/StaffForm.vue'),
        meta: { title: '编辑员工', requiresAuth: true, permission: 'staff:update' },
      },
      {
        path: ':id/schedules',
        name: 'StaffSchedule',
        component: () => import('@/views/staff/StaffSchedule.vue'),
        meta: { title: '排班管理', requiresAuth: true, permission: 'staff:read' },
      },
    ],
  },
  // Checkin management routes
  {
    path: '/checkins',
    name: 'CheckinList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '签到管理' },
    children: [
      {
        path: '',
        name: 'CheckinListPage',
        component: () => import('@/views/checkin/CheckinList.vue'),
        meta: { title: '签到列表', requiresAuth: true, permission: 'checkin:read' },
      },
      {
        path: 'stats',
        name: 'CheckinStats',
        component: () => import('@/views/checkin/CheckinStats.vue'),
        meta: { title: '签到统计', requiresAuth: true, permission: 'checkin:read' },
      },
    ],
  },
  // Finance management routes
  {
    path: '/finance',
    name: 'Finance',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '财务管理' },
    children: [
      {
        path: '',
        name: 'FinanceListPage',
        component: () => import('@/views/finance/FinanceList.vue'),
        meta: { title: '财务记录', requiresAuth: true, permission: 'finance:read' },
      },
      {
        path: 'report',
        name: 'FinanceReportPage',
        component: () => import('@/views/finance/FinanceReport.vue'),
        meta: { title: '财务报表', requiresAuth: true, permission: 'finance:read' },
      },
    ],
  },
  // Equipment management routes
  {
    path: '/equipment',
    name: 'EquipmentList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '设备管理' },
    children: [
      {
        path: '',
        name: 'EquipmentListPage',
        component: () => import('@/views/equipment/EquipmentList.vue'),
        meta: { title: '设备列表', requiresAuth: true, permission: 'equipment:read' },
      },
      {
        path: ':id',
        name: 'EquipmentDetail',
        component: () => import('@/views/equipment/EquipmentDetail.vue'),
        meta: { title: '设备详情', requiresAuth: true, permission: 'equipment:read' },
      },
      {
        path: 'create',
        name: 'EquipmentCreate',
        component: () => import('@/views/equipment/EquipmentForm.vue'),
        meta: { title: '新增设备', requiresAuth: true, permission: 'equipment:create' },
      },
      {
        path: ':id/edit',
        name: 'EquipmentEdit',
        component: () => import('@/views/equipment/EquipmentForm.vue'),
        meta: { title: '编辑设备', requiresAuth: true, permission: 'equipment:update' },
      },
    ],
  },
  // Achievement management routes
  {
    path: '/achievements',
    name: 'AchievementList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '成就管理' },
    children: [
      {
        path: '',
        name: 'AchievementListPage',
        component: () => import('@/views/achievement/AchievementList.vue'),
        meta: { title: '成就列表', requiresAuth: true, permission: 'achievement:read' },
      },
      {
        path: ':id',
        name: 'AchievementDetail',
        component: () => import('@/views/achievement/AchievementEdit.vue'),
        meta: { title: '成就详情', requiresAuth: true, permission: 'achievement:read' },
      },
      {
        path: 'create',
        name: 'AchievementCreate',
        component: () => import('@/views/achievement/AchievementEdit.vue'),
        meta: { title: '新增成就', requiresAuth: true, permission: 'achievement:create' },
      },
      {
        path: ':id/edit',
        name: 'AchievementEdit',
        component: () => import('@/views/achievement/AchievementEdit.vue'),
        meta: { title: '编辑成就', requiresAuth: true, permission: 'achievement:update' },
      },
    ],
  },
  // Product management routes
  {
    path: '/products',
    name: 'ProductList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '商品管理' },
    children: [
      {
        path: '',
        name: 'ProductListPage',
        component: () => import('@/views/product/ProductList.vue'),
        meta: { title: '商品列表', requiresAuth: true, permission: 'product:read' },
      },
      {
        path: ':id',
        name: 'ProductDetail',
        component: () => import('@/views/product/ProductEdit.vue'),
        meta: { title: '商品详情', requiresAuth: true, permission: 'product:read' },
      },
      {
        path: 'create',
        name: 'ProductCreate',
        component: () => import('@/views/product/ProductEdit.vue'),
        meta: { title: '新增商品', requiresAuth: true, permission: 'product:create' },
      },
      {
        path: ':id/edit',
        name: 'ProductEdit',
        component: () => import('@/views/product/ProductEdit.vue'),
        meta: { title: '编辑商品', requiresAuth: true, permission: 'product:update' },
      },
    ],
  },
  // Task management routes
  {
    path: '/tasks',
    name: 'TaskList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '任务管理' },
    children: [
      {
        path: '',
        name: 'TaskListPage',
        component: () => import('@/views/task/TaskList.vue'),
        meta: { title: '任务列表', requiresAuth: true, permission: 'task:read' },
      },
      {
        path: 'create',
        name: 'TaskCreate',
        component: () => import('@/views/task/TaskEdit.vue'),
        meta: { title: '新增任务', requiresAuth: true, permission: 'task:create' },
      },
      {
        path: ':id',
        name: 'TaskDetail',
        component: () => import('@/views/task/TaskEdit.vue'),
        meta: { title: '任务详情', requiresAuth: true, permission: 'task:read' },
      },
      {
        path: ':id/edit',
        name: 'TaskEdit',
        component: () => import('@/views/task/TaskEdit.vue'),
        meta: { title: '编辑任务', requiresAuth: true, permission: 'task:update' },
      },
    ],
  },
  // Notification management routes
  {
    path: '/notifications',
    name: 'NotificationList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '消息通知管理' },
    children: [
      {
        path: '',
        name: 'NotificationListPage',
        component: () => import('@/views/notification/NotificationList.vue'),
        meta: { title: '消息通知列表', requiresAuth: true, permission: 'notification:read' },
      },
    ],
  },
  // Gym setting routes
  {
    path: '/gym-setting',
    name: 'GymSetting',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '场馆设置' },
    children: [
      {
        path: '',
        name: 'GymSettingPage',
        component: () => import('@/views/gym-setting/GymSetting.vue'),
        meta: { title: '场馆设置', requiresAuth: true },
      },
    ],
  },
  // Invitation management routes
  {
    path: '/invitations',
    name: 'InvitationList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '邀约管理' },
    children: [
      {
        path: '',
        name: 'InvitationListPage',
        component: () => import('@/views/invitation/InvitationList.vue'),
        meta: { title: '邀约列表', requiresAuth: true, permission: 'invitation:read' },
      },
      {
        path: ':id',
        name: 'InvitationDetail',
        component: () => import('@/views/invitation/InvitationDetail.vue'),
        meta: { title: '邀约详情', requiresAuth: true, permission: 'invitation:read' },
      },
    ],
  },
  // Redeem review routes
  {
    path: '/redeems',
    name: 'RedeemList',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '兑换审核' },
    children: [
      {
        path: '',
        name: 'RedeemListPage',
        component: () => import('@/views/redeem/RedeemList.vue'),
        meta: { title: '兑换审核', requiresAuth: true, permission: 'product:read' },
      },
    ],
  },
  // Report routes
  {
    path: '/reports',
    name: 'ReportView',
    component: () => import('@/views/Layout.vue'),
    meta: { requiresAuth: true, title: '数据报表' },
    children: [
      {
        path: '',
        name: 'ReportViewPage',
        component: () => import('@/views/ReportView.vue'),
        meta: { title: '数据报表', requiresAuth: true, permission: 'report:read' },
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation guard
router.beforeEach((to, from, next) => {
  const userStore = useUserStore();

  // Set page title
  document.title = `${to.meta.title} - FitQuest 店长后台` || 'FitQuest 店长后台';

  // Check if route requires authentication
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    // Not logged in, redirect to login page
    next('/login');
  } else if (to.meta.requiresAuth && userStore.isLoggedIn) {
    // Logged in, check permissions
    const requiredPermission = to.meta.permission as string | undefined;

    if (requiredPermission) {
      // Check if user has the required permission
      if (userStore.hasPermission(requiredPermission)) {
        next();
      } else {
        // No permission, redirect to 403 page
        next('/403');
      }
    } else {
      // No specific permission required, allow access
      next();
    }
  } else if (to.path === '/login' && userStore.isLoggedIn) {
    // Already logged in, redirect to dashboard
    next('/dashboard');
  } else {
    // Public route or other cases
    next();
  }
});

export default router;
