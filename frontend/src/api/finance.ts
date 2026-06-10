import request from './index.js';

// Types
export interface IncomeRecord {
  id: number;
  memberId: number | null;
  amount: number;
  paymentMethod: string | null;
  description: string | null;
  category: string | null;
  createdAt: string;
  updatedAt: string;
  member?: Member;
}

export interface ExpenseRecord {
  id: number;
  amount: number;
  paymentMethod: string | null;
  description: string | null;
  category: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Member {
  id: number;
  name: string;
  phone: string;
}

export interface FinanceReport {
  summary: {
    totalIncome: number;
    totalExpense: number;
    netProfit: number;
  };
  incomeByCategory: CategoryData[];
  expenseByCategory: CategoryData[];
  incomeTrend: TrendData[];
  expenseTrend: TrendData[];
}

export interface CategoryData {
  category: string;
  total: number;
}

export interface TrendData {
  date: string;
  total: number;
}

export interface GetFinanceRecordsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  memberId?: number;
  startDate?: string;
  endDate?: string;
}

export interface GetFinanceReportParams {
  startDate?: string;
  endDate?: string;
  groupBy?: 'day' | 'month' | 'year';
}

export interface CreateIncomeRecordData {
  memberId?: number;
  amount: number;
  paymentMethod?: string;
  description?: string;
  category?: string;
}

export interface CreateExpenseRecordData {
  amount: number;
  paymentMethod?: string;
  description?: string;
  category?: string;
}

// API Functions
export function getIncomeRecords(params: GetFinanceRecordsParams) {
  return request({
    url: '/finance/income',
    method: 'get',
    params,
  });
}

export function getExpenseRecords(params: GetFinanceRecordsParams) {
  return request({
    url: '/finance/expense',
    method: 'get',
    params,
  });
}

export function createIncomeRecord(data: CreateIncomeRecordData) {
  return request({
    url: '/finance/income',
    method: 'post',
    data,
  });
}

export function createExpenseRecord(data: CreateExpenseRecordData) {
  return request({
    url: '/finance/expense',
    method: 'post',
    data,
  });
}

export function deleteIncomeRecord(id: number) {
  return request({
    url: `/finance/income/${id}`,
    method: 'delete',
  });
}

export function deleteExpenseRecord(id: number) {
  return request({
    url: `/finance/expense/${id}`,
    method: 'delete',
  });
}

export function getFinanceReport(params: GetFinanceReportParams) {
  return request({
    url: '/finance/report',
    method: 'get',
    params,
  });
}
