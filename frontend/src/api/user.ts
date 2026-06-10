import request from './index.js';

// Types
export interface User {
  id: string;
  phone: string;
  name: string;
  role: string;
  level?: number;
  xp?: number;
  coins?: number;
  reputation?: number;
  credit_score?: number;
  skill_points?: number;
  skills?: any;
  achievements?: any;
  login_days?: number;
  consecutive_failures?: number;
  comeback_count?: number;
  created_at?: string;
  last_login?: string;
}

export interface GetUsersParams {
  page?: number;
  pageSize?: number;
  search?: string;
  role?: string;
}

export interface GetUsersResponse {
  code: number;
  message: string;
  data: {
    items: User[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface CreateUserParams {
  phone: string;
  password: string;
  name: string;
  role?: string;
  level?: number;
  xp?: number;
  coins?: number;
  reputation?: number;
  credit_score?: number;
  skill_points?: number;
}

export interface UpdateUserParams {
  phone?: string;
  password?: string;
  name?: string;
  role?: string;
  level?: number;
  xp?: number;
  coins?: number;
  reputation?: number;
  credit_score?: number;
  skill_points?: number;
}

// API Functions
export function getUsers(params: GetUsersParams) {
  return request({
    url: '/users',
    method: 'get',
    params,
  });
}

export function getUserById(id: string) {
  return request({
    url: `/users/${id}`,
    method: 'get',
  });
}

export function createUser(data: CreateUserParams) {
  return request({
    url: '/users',
    method: 'post',
    data,
  });
}

export function updateUser(id: string, data: UpdateUserParams) {
  return request({
    url: `/users/${id}`,
    method: 'put',
    data,
  });
}

export function deleteUser(id: string) {
  return request({
    url: `/users/${id}`,
    method: 'delete',
  });
}

// Profile APIs
export interface UserProfile {
  id: number;
  username: string;
  email?: string;
  phone?: string;
  role?: {
    id: number;
    name: string;
    description?: string;
  };
  status?: 'active' | 'locked';
  lastLoginAt?: string;
  createdAt?: string;
}

export function getUserProfile() {
  return request({
    url: '/auth/profile',
    method: 'get',
  });
}

export function updateUserProfile(data: {
  email?: string;
  phone?: string;
}) {
  return request({
    url: '/auth/profile',
    method: 'put',
    data,
  });
}

export function changePassword(data: {
  oldPassword: string;
  newPassword: string;
}) {
  return request({
    url: '/auth/change-password',
    method: 'post',
    data,
  });
}
