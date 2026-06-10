import request from './index.js';

// Types
export interface Achievement {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  conditionType: string;
  conditionValue: number;
  xpReward?: number;
  coinReward?: number;
  isActive?: boolean;
  createdAt?: string;
}

export interface GetAchievementsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  conditionType?: string;
  isActive?: string;
}

export interface GetAchievementsResponse {
  code: number;
  message: string;
  data: {
    items: Achievement[];
    total: number;
    page: number;
    pageSize: number;
  };
}

// API Functions
export function getAchievements(params: GetAchievementsParams) {
  return request({
    url: '/achievements',
    method: 'get',
    params,
  });
}

export function getAchievementById(id: string) {
  return request({
    url: `/achievements/${id}`,
    method: 'get',
  });
}

export function createAchievement(data: Partial<Achievement>) {
  return request({
    url: '/achievements',
    method: 'post',
    data,
  });
}

export function updateAchievement(id: string, data: Partial<Achievement>) {
  return request({
    url: `/achievements/${id}`,
    method: 'put',
    data,
  });
}

export function deleteAchievement(id: string) {
  return request({
    url: `/achievements/${id}`,
    method: 'delete',
  });
}
