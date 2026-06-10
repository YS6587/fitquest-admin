import axios, { type AxiosInstance } from 'axios';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/stores/user.js';
import router from '@/router';

const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Flag to prevent multiple refresh token requests
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: any) => void;
  reject: (reason?: any) => void;
}> = [];

function processQueue(error: any, token: string | null) {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
}

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const userStore = useUserStore();
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  async (error) => {
    const userStore = useUserStore();
    const originalRequest = error.config;

    if (error.response) {
      const { status, data } = error.response;

      switch (status) {
        case 401:
          // Check if it's a token expiration error
          if (data.message?.includes('expired') || data.message?.includes('Token')) {
            // Token expired, try to refresh
            if (!originalRequest._retry) {
              originalRequest._retry = true;

              if (isRefreshing) {
                // If already refreshing, queue this request
                return new Promise((resolve, reject) => {
                  failedQueue.push({ resolve, reject });
                })
                  .then((token) => {
                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    return apiClient(originalRequest);
                  })
                  .catch((err) => {
                    return Promise.reject(err);
                  });
              }

              isRefreshing = true;

              try {
                // Try to refresh token
                const refreshResult = await apiClient.post('/auth/refresh', {
                  refreshToken: userStore.refreshToken,
                });

                if (refreshResult.code === 200) {
                  const { token } = refreshResult.data;

                  // Update store and localStorage
                  userStore.updateToken(token);

                  // Process queued requests
                  processQueue(null, token);

                  // Retry original request
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                  return apiClient(originalRequest);
                } else {
                  throw new Error('Refresh token failed');
                }
              } catch (refreshError) {
                // Refresh failed, logout user
                processQueue(refreshError, null);
                userStore.logout();
                router.push('/login');
                ElMessage.error('登录已过期，请重新登录');
                return Promise.reject(refreshError);
              } finally {
                isRefreshing = false;
              }
            }
          } else {
            // Other 401 error (e.g., invalid credentials)
            ElMessage.error(data.message || '认证失败');
          }
          break;

        case 403:
          ElMessage.error('没有权限访问此资源');
          break;

        case 404:
          ElMessage.error('请求的资源不存在');
          break;

        case 409:
          ElMessage.error(data.message || '操作冲突');
          break;

        case 422:
          ElMessage.error(data.message || '参数验证失败');
          break;

        case 500:
          ElMessage.error('服务器内部错误');
          break;

        default:
          ElMessage.error(data.message || '请求失败');
      }
    } else if (error.request) {
      // Network error
      ElMessage.error('网络错误，请检查网络连接');
    } else {
      // Request configuration error
      ElMessage.error('请求配置错误');
    }

    return Promise.reject(error);
  }
);

export default apiClient;
export { apiClient as request };
