import request from './index.js';

// 课程类型接口
export interface CourseType {
  id: number;
  name: string;
  durationMinutes: number;
  maxParticipants: number;
  description?: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

// 获取课程类型列表
export function getCourseTypes(params: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
}) {
  return request({
    url: '/course-types',
    method: 'get',
    params,
  });
}

// 获取单个课程类型
export function getCourseTypeById(id: number) {
  return request({
    url: `/course-types/${id}`,
    method: 'get',
  });
}

// 创建课程类型
export function createCourseType(data: {
  name: string;
  durationMinutes: number;
  maxParticipants: number;
  description?: string;
  status?: 'active' | 'inactive';
}) {
  return request({
    url: '/course-types',
    method: 'post',
    data,
  });
}

// 更新课程类型
export function updateCourseType(id: number, data: {
  name?: string;
  durationMinutes?: number;
  maxParticipants?: number;
  description?: string;
  status?: 'active' | 'inactive';
}) {
  return request({
    url: `/course-types/${id}`,
    method: 'put',
    data,
  });
}

// 删除课程类型
export function deleteCourseType(id: number) {
  return request({
    url: `/course-types/${id}`,
    method: 'delete',
  });
}

// 获取活跃课程类型（用于下拉选择）
export function getActiveCourseTypes() {
  return request({
    url: '/course-types/active',
    method: 'get',
  });
}
