import request from './index.js';

export interface RedeemRecord {
  id: string;
  userId: string;
  userName?: string;
  userAvatar?: string;
  productId: string;
  productName: string;
  productIcon?: string;
  category: string;
  price: number;
  status: 'pending' | 'approved' | 'rejected' | 'auto_completed';
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNote?: string;
  redeemInfo?: any;
  createdAt: string;
}

export interface GetRedeemsParams {
  page?: number;
  pageSize?: number;
  status?: string;
  category?: string;
}

export interface GetRedeemsResponse {
  code: number;
  data: {
    items: RedeemRecord[];
    total: number;
    page: number;
    pageSize: number;
  };
}

// 获取兑换审核列表（调用小程序后端API）
export function getRedeemList(params: GetRedeemsParams) {
  return request({
    url: '/redeems',
    method: 'get',
    params,
  });
}

// 审核兑换（通过/拒绝）
export function reviewRedeem(data: { redeemId: string; action: 'approved' | 'rejected'; note?: string }) {
  return request({
    url: '/redeems/review',
    method: 'post',
    data,
  });
}

// 兑换统计
export function getRedeemStats() {
  return request({
    url: '/redeems/stats',
    method: 'get',
  });
}
