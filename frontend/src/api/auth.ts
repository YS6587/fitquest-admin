import request from '@/utils/request.js';
import type { LoginRequest, ApiResponse } from '@/types/api.js';

export function login(data: LoginRequest): Promise<ApiResponse> {
  return request.post('/auth/login', data);
}

export function logout(): Promise<ApiResponse> {
  return request.post('/auth/logout');
}

export function refreshToken(refreshToken: string): Promise<ApiResponse> {
  return request.post('/auth/refresh', { refreshToken });
}

export function changePassword(oldPassword: string, newPassword: string): Promise<ApiResponse> {
  return request.put('/auth/change-password', {
    oldPassword,
    newPassword,
  });
}
