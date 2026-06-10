import request from './index.js';

// 消息通知接口
export interface Notification {
  id: number;
  title: string;
  content: string;
  type: 'system' | 'marketing' | 'reminder' | 'alert';
  targetType: 'all' | 'member' | 'staff' | 'role';
  targetId?: number;
  senderId: number;
  isRead: boolean;
  readTime?: string;
  sendTime: string;
  status: 'draft' | 'scheduled' | 'sent' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  sender?: {
    id: number;
    username: string;
  };
}

// 获取消息通知列表
export function getNotifications(params: {
  page?: number;
  pageSize?: number;
  search?: string;
  type?: string;
  status?: string;
  targetType?: string;
}) {
  return request({
    url: '/notifications',
    method: 'get',
    params,
  });
}

// 获取单个消息通知
export function getNotificationById(id: number) {
  return request({
    url: `/notifications/${id}`,
    method: 'get',
  });
}

// 创建消息通知
export function createNotification(data: {
  title: string;
  content: string;
  type: 'system' | 'marketing' | 'reminder' | 'alert';
  targetType: 'all' | 'member' | 'staff' | 'role';
  targetId?: number;
  sendTime?: string;
  status?: 'draft' | 'scheduled' | 'sent' | 'cancelled';
}) {
  return request({
    url: '/notifications',
    method: 'post',
    data,
  });
}

// 更新消息通知
export function updateNotification(id: number, data: {
  title?: string;
  content?: string;
  type?: 'system' | 'marketing' | 'reminder' | 'alert';
  targetType?: 'all' | 'member' | 'staff' | 'role';
  targetId?: number;
  sendTime?: string;
  status?: 'draft' | 'scheduled' | 'sent' | 'cancelled';
}) {
  return request({
    url: `/notifications/${id}`,
    method: 'put',
    data,
  });
}

// 删除消息通知
export function deleteNotification(id: number) {
  return request({
    url: `/notifications/${id}`,
    method: 'delete',
  });
}

// 发送消息通知
export function sendNotification(id: number) {
  return request({
    url: `/notifications/${id}/send`,
    method: 'post',
  });
}

// 获取未读消息数量
export function getUnreadNotificationCount() {
  return request({
    url: '/notifications/unread-count',
    method: 'get',
  });
}
