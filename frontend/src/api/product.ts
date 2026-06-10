import request from './index.js';

// Types
export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  category?: string;
  icon?: string;
  stock?: number;
  redeemInfo?: string;
  isActive?: boolean;
  createdAt?: string;
}

export interface GetProductsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  isActive?: string;
}

export interface GetProductsResponse {
  code: number;
  message: string;
  data: {
    items: Product[];
    total: number;
    page: number;
    pageSize: number;
  };
}

// API Functions
export function getProducts(params: GetProductsParams) {
  return request({
    url: '/products',
    method: 'get',
    params,
  });
}

export function getProductById(id: string) {
  return request({
    url: `/products/${id}`,
    method: 'get',
  });
}

export function createProduct(data: Partial<Product>) {
  return request({
    url: '/products',
    method: 'post',
    data,
  });
}

export function updateProduct(id: string, data: Partial<Product>) {
  return request({
    url: `/products/${id}`,
    method: 'put',
    data,
  });
}

export function deleteProduct(id: string) {
  return request({
    url: `/products/${id}`,
    method: 'delete',
  });
}
