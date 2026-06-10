import request from '@/utils/request';

// Task API Functions

export function getTasks(params: {
  page?: number;
  pageSize?: number;
  status?: string;
  keyword?: string;
}) {
  return request({
    url: '/tasks',
    method: 'get',
    params,
  });
}

export function getTaskById(id: string) {
  return request({
    url: `/tasks/${id}`,
    method: 'get',
  });
}

export function createTask(data: {
  name: string;
  title?: string;
  desc?: string;
  description?: string;
  icon?: string;
  type?: 'one_time' | 'daily' | 'weekly' | 'milestone';
  category?: string;
  difficulty?: number;
  xp?: number;
  coins?: number;
  maxPerDay?: number;
  estimatedTime?: string;
  steps?: any;
  tips?: any;
  requirements?: string;
  verificationType?: string;
  verificationConfig?: any;
  status?: 'active' | 'inactive';
  isActive?: boolean;
}) {
  return request({
    url: '/tasks',
    method: 'post',
    data,
  });
}

export function updateTask(id: string, data: {
  name?: string;
  title?: string;
  desc?: string;
  description?: string;
  icon?: string;
  type?: string;
  category?: string;
  difficulty?: number;
  xp?: number;
  coins?: number;
  maxPerDay?: number;
  estimatedTime?: string;
  steps?: any;
  tips?: any;
  requirements?: string;
  verificationType?: string;
  verificationConfig?: any;
  status?: 'active' | 'inactive';
  isActive?: boolean;
}) {
  return request({
    url: `/tasks/${id}`,
    method: 'put',
    data,
  });
}

export function deleteTask(id: string) {
  return request({
    url: `/tasks/${id}`,
    method: 'delete',
  });
}
