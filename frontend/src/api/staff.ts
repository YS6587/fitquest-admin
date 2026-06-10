import request from './index.js';

// Types
export interface Staff {
  id: number;
  name: string;
  phone?: string;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
  position: string;
  hireDate: string;
  status: 'active' | 'resigned';
  userId?: number;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: number;
    username: string;
    email: string;
  };
  schedules?: StaffSchedule[];
}

export interface StaffSchedule {
  id: number;
  staffId: number;
  workDate: string;
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  staff?: Staff;
}

export interface GetStaffParams {
  page?: number;
  pageSize?: number;
  position?: string;
  status?: string;
  keyword?: string;
}

export interface GetStaffResponse {
  code: number;
  message: string;
  data: {
    items: Staff[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface CreateStaffData {
  name: string;
  phone?: string;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
  position: string;
  hireDate: string;
  status?: 'active' | 'resigned';
  userId?: number;
}

export interface UpdateStaffData {
  name?: string;
  phone?: string;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
  position?: string;
  hireDate?: string;
  status?: 'active' | 'resigned';
  userId?: number;
}

export interface CreateStaffScheduleData {
  workDate: string;
  startTime: string;
  endTime: string;
  status?: 'scheduled' | 'completed' | 'cancelled';
}

export interface UpdateStaffScheduleData {
  workDate?: string;
  startTime?: string;
  endTime?: string;
  status?: 'scheduled' | 'completed' | 'cancelled';
}

// API Functions
export function getStaffList(params: GetStaffParams) {
  return request({
    url: '/staff',
    method: 'get',
    params,
  });
}

export function getStaffById(id: number) {
  return request({
    url: `/staff/${id}`,
    method: 'get',
  });
}

export function createStaff(data: CreateStaffData) {
  return request({
    url: '/staff',
    method: 'post',
    data,
  });
}

export function updateStaff(id: number, data: UpdateStaffData) {
  return request({
    url: `/staff/${id}`,
    method: 'put',
    data,
  });
}

export function deleteStaff(id: number) {
  return request({
    url: `/staff/${id}`,
    method: 'delete',
  });
}

export function getStaffSchedules(id: number) {
  return request({
    url: `/staff/${id}/schedules`,
    method: 'get',
  });
}

export function createStaffSchedule(id: number, data: CreateStaffScheduleData) {
  return request({
    url: `/staff/${id}/schedules`,
    method: 'post',
    data,
  });
}

export function updateStaffSchedule(scheduleId: number, data: UpdateStaffScheduleData) {
  return request({
    url: `/staff/schedules/${scheduleId}`,
    method: 'put',
    data,
  });
}

export function deleteStaffSchedule(scheduleId: number) {
  return request({
    url: `/staff/schedules/${scheduleId}`,
    method: 'delete',
  });
}

export interface CopyLastWeekScheduleData {
  targetDate?: string;
}

export function copyLastWeekSchedule(id: number, data: CopyLastWeekScheduleData = {}) {
  return request({
    url: `/staff/${id}/schedules/copy-last-week`,
    method: 'post',
    data,
  });
}
