import request from './index.js';

// Types
export interface DashboardStats {
  totalMembers: number;
  todayCheckins: number;
  monthIncome: number;
  activeCourses: number;
}

export interface MemberGrowthData {
  date: string;
  count: number;
}

export interface IncomeData {
  date: string;
  total: number;
}

export interface CoursePopularityData {
  course_type_id: number;
  course_type_name: string;
  booking_count: number;
}

export interface CheckinData {
  date: string;
  count: number;
}

export interface ReportParams {
  startDate?: string;
  endDate?: string;
  groupBy?: 'day' | 'month';
}

// API Functions
export function getDashboardStats() {
  return request({
    url: '/reports/dashboard',
    method: 'get',
  });
}

export function getMemberGrowthReport(params: ReportParams) {
  return request({
    url: '/reports/member-growth',
    method: 'get',
    params,
  });
}

export function getIncomeReport(params: ReportParams) {
  return request({
    url: '/reports/income',
    method: 'get',
    params,
  });
}

export function getCoursePopularityReport() {
  return request({
    url: '/reports/course-popularity',
    method: 'get',
  });
}

export function getCheckinReport(params: ReportParams) {
  return request({
    url: '/reports/checkin',
    method: 'get',
    params,
  });
}
