import request from './index.js';

// Types
export interface Invitation {
  id: string;
  userId?: string;
  customerPhone?: string;
  customerName?: string;
  status: 'pending' | 'confirmed' | 'arrived' | 'rejected' | 'expired';
  createdAt?: string;
  confirmedAt?: string;
}

export interface GetInvitationsParams {
  page?: number;
  pageSize?: number;
  status?: string;
  customerPhone?: string;
}

export interface GetInvitationsResponse {
  code: number;
  message: string;
  data: {
    items: Invitation[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface UpdateInvitationStatusBody {
  status: 'pending' | 'confirmed' | 'arrived' | 'rejected' | 'expired';
}

// API Functions
export function getInvitations(params: GetInvitationsParams) {
  return request({
    url: '/invitations',
    method: 'get',
    params,
  });
}

export function getInvitationById(id: string) {
  return request({
    url: `/invitations/${id}`,
    method: 'get',
  });
}

export function updateInvitationStatus(id: string, data: UpdateInvitationStatusBody) {
  return request({
    url: `/invitations/${id}/status`,
    method: 'put',
    data,
  });
}

export function deleteInvitation(id: string) {
  return request({
    url: `/invitations/${id}`,
    method: 'delete',
  });
}
