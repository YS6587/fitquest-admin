import request from './index.js';

// Types
export interface Equipment {
  id: number;
  name: string;
  type: string;
  serialNumber?: string;
  purchaseDate?: string;
  status: 'active' | 'maintenance' | 'retired';
  location?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  maintenanceRecords?: EquipmentMaintenance[];
}

export interface EquipmentMaintenance {
  id: number;
  equipmentId: number;
  maintenanceDate: string;
  description: string;
  cost?: number;
  createdAt: string;
  updatedAt: string;
}

export interface GetEquipmentParams {
  page?: number;
  pageSize?: number;
  search?: string;
  type?: string;
  status?: string;
  location?: string;
}

export interface GetEquipmentResponse {
  code: number;
  message: string;
  data: {
    items: Equipment[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface CreateEquipmentData {
  name: string;
  type: string;
  serialNumber?: string;
  purchaseDate?: string;
  status?: 'active' | 'maintenance' | 'retired';
  location?: string;
  notes?: string;
}

export interface CreateMaintenanceData {
  maintenanceDate: string;
  description: string;
  cost?: number;
}

// API Functions
export function getEquipmentList(params: GetEquipmentParams) {
  return request({
    url: '/equipment',
    method: 'get',
    params,
  });
}

export function getEquipmentById(id: number) {
  return request({
    url: `/equipment/${id}`,
    method: 'get',
  });
}

export function createEquipment(data: CreateEquipmentData) {
  return request({
    url: '/equipment',
    method: 'post',
    data,
  });
}

export function updateEquipment(id: number, data: Partial<CreateEquipmentData>) {
  return request({
    url: `/equipment/${id}`,
    method: 'put',
    data,
  });
}

export function deleteEquipment(id: number) {
  return request({
    url: `/equipment/${id}`,
    method: 'delete',
  });
}

export function getMaintenanceRecords(id: number) {
  return request({
    url: `/equipment/${id}/maintenance`,
    method: 'get',
  });
}

export function createMaintenanceRecord(id: number, data: CreateMaintenanceData) {
  return request({
    url: `/equipment/${id}/maintenance`,
    method: 'post',
    data,
  });
}
