import request from './index.js';

// Types
export interface CourseType {
  id: number;
  name: string;
  durationMinutes: number;
  maxParticipants: number;
  description?: string;
  status: 'active' | 'inactive';
}

export interface Course {
  id: number;
  courseTypeId: number;
  coachId: number;
  startTime: string;
  endTime: string;
  currentParticipants: number;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  courseType?: CourseType;
  coach?: any;
  bookings?: CourseBooking[];
}

export interface CourseBooking {
  id: number;
  courseId: number;
  memberId: number;
  bookingTime: string;
  status: 'booked' | 'cancelled' | 'attended';
  checkinTime?: string;
  createdAt: string;
  member?: any;
}

export interface GetCoursesParams {
  page?: number;
  pageSize?: number;
  courseTypeId?: number;
  coachId?: number;
  startDate?: string;
  endDate?: string;
  status?: string;
}

export interface GetCoursesResponse {
  code: number;
  message: string;
  data: {
    items: Course[];
    total: number;
    page: number;
    pageSize: number;
  };
}

// API Functions
export function getCourseTypes() {
  return request({
    url: '/courses/course-types',
    method: 'get',
  });
}

export function getCourses(params: GetCoursesParams) {
  return request({
    url: '/courses',
    method: 'get',
    params,
  });
}

export function getCourseById(id: number) {
  return request({
    url: `/courses/${id}`,
    method: 'get',
  });
}

export function createCourse(data: Partial<Course>) {
  return request({
    url: '/courses',
    method: 'post',
    data,
  });
}

export function updateCourse(id: number, data: Partial<Course>) {
  return request({
    url: `/courses/${id}`,
    method: 'put',
    data,
  });
}

export function deleteCourse(id: number) {
  return request({
    url: `/courses/${id}`,
    method: 'delete',
  });
}

export function getCourseBookings(id: number) {
  return request({
    url: `/courses/${id}/bookings`,
    method: 'get',
  });
}

export function checkinCourse(id: number, data: { memberId: number }) {
  return request({
    url: `/courses/${id}/checkin`,
    method: 'post',
    data,
  });
}

export function cancelCourse(id: number, data?: { cancelReason?: string }) {
  return request({
    url: `/courses/${id}/cancel`,
    method: 'post',
    data,
  });
}

export function rescheduleCourse(id: number, data: { newStartTime: string; newEndTime: string; rescheduleReason?: string }) {
  return request({
    url: `/courses/${id}/reschedule`,
    method: 'post',
    data,
  });
}
