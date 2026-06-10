import apiClient from '@/api/index.js';

export const request = apiClient;

export const get = <T = any>(url: string, params?: any): Promise<T> => {
  return request.get(url, { params });
};

export const post = <T = any>(url: string, data?: any): Promise<T> => {
  return request.post(url, data);
};

export const put = <T = any>(url: string, data?: any): Promise<T> => {
  return request.put(url, data);
};

export const del = <T = any>(url: string, params?: any): Promise<T> => {
  return request.delete(url, { params });
};

export default request;
