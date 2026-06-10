import request from './index.js';

// 会员卡类型接口
export interface MemberCardType {
  id: number;
  name: string;
  durationDays: number;
  price: number;
  description?: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

// 获取会员卡类型列表
export function getMemberCardTypes(params: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
}) {
  return request({
    url: '/member-card-types',
    method: 'get',
    params,
  });
}

// 获取单个会员卡类型
export function getMemberCardTypeById(id: number) {
  return request({
    url: `/member-card-types/${id}`,
    method: 'get',
  });
}

// 创建会员卡类型
export function createMemberCardType(data: {
  name: string;
  durationDays: number;
  price: number;
  description?: string;
  status?: 'active' | 'inactive';
}) {
  return request({
    url: '/member-card-types',
    method: 'post',
    data,
  });
}

// 更新会员卡类型
export function updateMemberCardType(id: number, data: {
  name?: string;
  durationDays?: number;
  price?: number;
  description?: string;
  status?: 'active' | 'inactive';
}) {
  return request({
    url: `/member-card-types/${id}`,
    method: 'put',
    data,
  });
}

// 删除会员卡类型
export function deleteMemberCardType(id: number) {
  return request({
    url: `/member-card-types/${id}`,
    method: 'delete',
  });
}

// 获取活跃会员卡类型（用于下拉选择）
export function getActiveMemberCardTypes() {
  return request({
    url: '/member-card-types/active',
    method: 'get',
  });
}
