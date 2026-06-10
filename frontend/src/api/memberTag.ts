import request from '@/utils/request';
import { APIResponse } from './types';

// 会员标签接口定义
export interface MemberTag {
  id: number;
  name: string;
  color: string;
  description?: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface MemberTagQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
}

export interface CreateMemberTagDTO {
  name: string;
  color?: string;
  description?: string;
}

export interface UpdateMemberTagDTO {
  name?: string;
  color?: string;
  description?: string;
  status?: 'active' | 'inactive';
}

export interface MemberTagResponse {
  items: MemberTag[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * 获取会员标签列表
 */
export function getMemberTags(params: MemberTagQuery): Promise<APIResponse<MemberTagResponse>> {
  return request({
    url: '/member-tags',
    method: 'get',
    params,
  });
}

/**
 * 获取会员标签详情
 */
export function getMemberTagById(id: number): Promise<APIResponse<MemberTag>> {
  return request({
    url: `/member-tags/${id}`,
    method: 'get',
  });
}

/**
 * 创建会员标签
 */
export function createMemberTag(data: CreateMemberTagDTO): Promise<APIResponse<MemberTag>> {
  return request({
    url: '/member-tags',
    method: 'post',
    data,
  });
}

/**
 * 更新会员标签
 */
export function updateMemberTag(id: number, data: UpdateMemberTagDTO): Promise<APIResponse<MemberTag>> {
  return request({
    url: `/member-tags/${id}`,
    method: 'put',
    data,
  });
}

/**
 * 删除会员标签
 */
export function deleteMemberTag(id: number): Promise<APIResponse<void>> {
  return request({
    url: `/member-tags/${id}`,
    method: 'delete',
  });
}

/**
 * 获取会员的标签
 */
export function getMemberTagsByMemberId(memberId: number): Promise<APIResponse<MemberTag[]>> {
  return request({
    url: `/member-tags/member/${memberId}`,
    method: 'get',
  });
}

/**
 * 为会员添加标签
 */
export function addTagToMember(memberId: number, tagId: number): Promise<APIResponse<MemberTag[]>> {
  return request({
    url: `/member-tags/member/${memberId}`,
    method: 'post',
    data: { tagId },
  });
}

/**
 * 移除会员的标签
 */
export function removeTagFromMember(memberId: number, tagId: number): Promise<APIResponse<MemberTag[]>> {
  return request({
    url: `/member-tags/member/${memberId}/${tagId}`,
    method: 'delete',
  });
}
