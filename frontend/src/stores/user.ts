import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { login as loginApi, refreshToken as refreshTokenApi } from '@/api/auth.js';
import type { LoginRequest, LoginResponse, UserInfo } from '@/types/api.js';

export const useUserStore = defineStore(
  'user',
  () => {
    // State
    const token = ref<string>(localStorage.getItem('fitquest_token') || '');
    const refreshToken = ref<string>(localStorage.getItem('fitquest_refresh_token') || '');
    const userInfo = ref<UserInfo | null>(
      JSON.parse(localStorage.getItem('fitquest_user') || 'null')
    );
    const permissions = ref<string[]>(
      JSON.parse(localStorage.getItem('fitquest_permissions') || '[]')
    );

    // Getters
    const isLoggedIn = computed(() => !!token.value);
    const userRole = computed(() => userInfo.value?.role || '');
    const userName = computed(() => userInfo.value?.staff?.name || userInfo.value?.username || '');
    const userPermissions = computed(() => permissions.value);

    // Actions
    async function login(username: string, password: string): Promise<void> {
      const data: LoginRequest = { username, password };
      const response = await loginApi(data);

      if (response.code === 200) {
        const loginData: LoginResponse = response.data;
        token.value = loginData.token;
        refreshToken.value = loginData.refreshToken;
        userInfo.value = loginData.user;
        permissions.value = loginData.user.permissions || [];

        // Save to localStorage
        localStorage.setItem('fitquest_token', loginData.token);
        localStorage.setItem('fitquest_refresh_token', loginData.refreshToken);
        localStorage.setItem('fitquest_user', JSON.stringify(loginData.user));
        localStorage.setItem('fitquest_permissions', JSON.stringify(permissions.value));
      } else {
        throw new Error(response.message || 'Login failed');
      }
    }

    function logout(): void {
      token.value = '';
      refreshToken.value = '';
      userInfo.value = null;
      permissions.value = [];

      // Clear localStorage
      localStorage.removeItem('fitquest_token');
      localStorage.removeItem('fitquest_refresh_token');
      localStorage.removeItem('fitquest_user');
      localStorage.removeItem('fitquest_permissions');

      // Redirect to login page
      window.location.href = '/login';
    }

    function initUserFromStorage(): void {
      const storedToken = localStorage.getItem('fitquest_token');
      const storedRefreshToken = localStorage.getItem('fitquest_refresh_token');
      const storedUserInfo = localStorage.getItem('fitquest_user');
      const storedPermissions = localStorage.getItem('fitquest_permissions');

      if (storedToken) {
        token.value = storedToken;
      }

      if (storedRefreshToken) {
        refreshToken.value = storedRefreshToken;
      }

      if (storedUserInfo) {
        try {
          userInfo.value = JSON.parse(storedUserInfo);
        } catch (error) {
          console.error('Failed to parse user info from storage', error);
          logout();
        }
      }

      if (storedPermissions) {
        try {
          permissions.value = JSON.parse(storedPermissions);
        } catch (error) {
          console.error('Failed to parse permissions from storage', error);
          permissions.value = [];
        }
      }
    }

    function updateToken(newToken: string): void {
      token.value = newToken;
      localStorage.setItem('fitquest_token', newToken);
    }

    function hasPermission(permission: string): boolean {
      return permissions.value.includes(permission);
    }

    function hasAnyPermission(permissionList: string[]): boolean {
      return permissionList.some((p) => permissions.value.includes(p));
    }

    return {
      token,
      refreshToken,
      userInfo,
      permissions,
      isLoggedIn,
      userRole,
      userName,
      userPermissions,
      login,
      logout,
      initUserFromStorage,
      updateToken,
      hasPermission,
      hasAnyPermission,
    };
  },
  {
    persist: false, // We're manually handling localStorage
  }
);
