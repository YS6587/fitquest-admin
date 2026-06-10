import request from './index.js';

// Types
export interface Checkin {
  id: number;
  memberId: number;
  checkinTime: string;
  checkinType: 'face' | 'qrcode' | 'manual';
  notes?: string;
  createdAt: string;
  member?: Member;
}

export interface Member {
  id: number;
  name: string;
  phone: string;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
  address?: string;
  memberCardTypeId?: number;
  cardExpireDate?: string;
  status: 'active' | 'expired' | 'frozen';
  createdAt: string;
  updatedAt: string;
}

export interface GetCheckinsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  memberId?: number;
  checkinType?: string;
  startDate?: string;
  endDate?: string;
}

export interface GetCheckinsResponse {
  code: number;
  message: string;
  data: {
    items: Checkin[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface GetCheckinStatsResponse {
  code: number;
  message: string;
  data: {
    totalCheckins: number;
    todayCheckins: number;
    weekCheckins: number;
    monthCheckins: number;
    checkinsByType: Array<{ checkinType: string; count: number }>;
    checkinsByDate: Array<{ date: string; count: number }>;
  };
}

// API Functions
export function getCheckins(params: GetCheckinsParams) {
  return request({
    url: '/checkins',
    method: 'get',
    params,
  });
}

export function getCheckinById(id: number) {
  return request({
    url: `/checkins/${id}`,
    method: 'get',
  });
}

export function createCheckin(data: Partial<Checkin>) {
  return request({
    url: '/checkins',
    method: 'post',
    data,
  });
}

export function deleteCheckin(id: number) {
  return request({
    url: `/checkins/${id}`,
    method: 'delete',
  });
}

export function getCheckinStats(params: { startDate?: string; endDate?: string }) {
  return request({
    url: '/checkins/stats',
    method: 'get',
    params,
  });
}

export function exportCheckins(params: { startDate?: string; endDate?: string }) {
  return request({
    url: '/checkins/export',
    method: 'get',
    params,
    responseType: 'blob',
  });
}
