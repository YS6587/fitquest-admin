export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data?: T;
  errors?: ApiError[];
}

export interface ApiError {
  field?: string;
  message: string;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginationResponse {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedData<T> {
  list: T[];
  pagination: PaginationResponse;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  expiresIn: number;
  user: UserInfo;
}

export interface UserInfo {
  id: number;
  username: string;
  role: 'owner' | 'coach' | 'reception';
  staff?: StaffInfo;
  wechatOpenId?: string;
  wechatUnionId?: string;
}

export interface StaffInfo {
  id: number;
  name: string;
  phone: string;
  avatarUrl?: string;
}

export interface DashboardStats {
  todayNewMembers: number;
  todayCheckins: number;
  monthlyIncome: number;
  equipmentInMaintenance: number;
}
