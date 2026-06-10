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

export interface Transaction {
  id: number;
  memberId: number;
  type: 'income' | 'expense';
  amount: number;
  paymentMethod?: string;
  description?: string;
  createdAt: string;
}

export interface GetMembersParams {
  page?: number;
  pageSize?: number;
  search?: string;
  memberCardTypeId?: number;
  status?: string;
}

export interface GetMembersResponse {
  code: number;
  message: string;
  data: {
    items: Member[];
    total: number;
    page: number;
    pageSize: number;
  };
}

// API Functions
export function getMembers(params: GetMembersParams) {
  return request({
    url: '/members',
    method: 'get',
    params,
  });
}

export function getMemberById(id: number) {
  return request({
    url: `/members/${id}`,
    method: 'get',
  });
}

export function createMember(data: Partial<Member>) {
  return request({
    url: '/members',
    method: 'post',
    data,
  });
}

export function updateMember(id: number, data: Partial<Member>) {
  return request({
    url: `/members/${id}`,
    method: 'put',
    data,
  });
}

export function deleteMember(id: number) {
  return request({
    url: `/members/${id}`,
    method: 'delete',
  });
}

export function getMemberTransactions(id: number) {
  return request({
    url: `/members/${id}/transactions`,
    method: 'get',
  });
}

export function getMemberCardTypes() {
  return request({
    url: '/members/card-types',
    method: 'get',
  });
}
