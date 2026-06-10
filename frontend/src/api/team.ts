import request from './index.js';

// Types
export interface Team {
  id: string;
  name: string;
  description?: string;
  trainerId?: string;
  trainerName?: string;
  members?: string; // JSON string array of member IDs
  maxMembers?: number;
  status: 'active' | 'inactive';
  totalWorkouts?: number;
  totalXp?: number;
  createdAt: string;
  updatedAt: string;
}

export interface GetTeamsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
}

export interface GetTeamsResponse {
  code: number;
  message: string;
  data: {
    items: Team[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface CreateTeamData {
  name: string;
  description?: string;
  trainerId?: string;
  trainerName?: string;
  members?: string[]; // Array of member IDs
  maxMembers?: number;
  status?: 'active' | 'inactive';
}

export interface UpdateTeamData {
  name?: string;
  description?: string;
  trainerId?: string;
  trainerName?: string;
  members?: string[]; // Array of member IDs
  maxMembers?: number;
  status?: 'active' | 'inactive';
}

// API Functions
export function getTeams(params: GetTeamsParams) {
  return request({
    url: '/teams',
    method: 'get',
    params,
  });
}

export function getTeamById(id: string) {
  return request({
    url: `/teams/${id}`,
    method: 'get',
  });
}

export function createTeam(data: CreateTeamData) {
  return request({
    url: '/teams',
    method: 'post',
    data,
  });
}

export function updateTeam(id: string, data: UpdateTeamData) {
  return request({
    url: `/teams/${id}`,
    method: 'put',
    data,
  });
}

export function deleteTeam(id: string) {
  return request({
    url: `/teams/${id}`,
    method: 'delete',
  });
}
