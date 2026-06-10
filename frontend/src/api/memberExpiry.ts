import request from './index.js';

// Types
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
  memberCardType?: MemberCardType;
}

export interface MemberCardType {
  id: number;
  name: string;
  durationDays: number;
  price: number;
  description?: string;
  status: 'active' | 'inactive';
}

export interface GetExpiringMembersParams {
  days?: number;
}

export interface SendReminderData {
  memberIds: number[];
}

// API Functions
export function getExpiringMembers(params: GetExpiringMembersParams) {
  return request({
    url: '/members/expiring',
    method: 'get',
    params,
  });
}

export function sendExpiryReminder(data: SendReminderData) {
  return request({
    url: '/members/send-reminder',
    method: 'post',
    data,
  });
}
