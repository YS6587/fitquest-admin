import { Request, Response } from 'express';
import { Op, fn, col } from 'sequelize';
import { IncomeRecord, ExpenseRecord, Member } from '../models/index.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetFinanceRecordsQuery {
  page?: string;
  pageSize?: string;
  search?: string;
  category?: string;
  memberId?: string;
  startDate?: string;
  endDate?: string;
}

interface CreateIncomeRecordBody {
  memberId?: number;
  amount: number;
  paymentMethod?: string;
  description?: string;
  category?: string;
}

interface CreateExpenseRecordBody {
  amount: number;
  paymentMethod?: string;
  description?: string;
  category?: string;
}

interface GetFinanceReportQuery {
  startDate?: string;
  endDate?: string;
  groupBy?: 'day' | 'month' | 'year';
}

export async function getIncomeRecords(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      search,
      category,
      memberId,
      startDate,
      endDate,
    } = req.query as GetFinanceRecordsQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    // Build where clause
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { description: { [Op.like]: `%${search}%` } },
        { category: { [Op.like]: `%${search}%` } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (memberId) {
      where.memberId = parseInt(String(memberId), 10);
    }

    if (startDate) {
      where.createdAt = {
        ...where.createdAt,
        [Op.gte]: new Date(startDate),
      };
    }

    if (endDate) {
      where.createdAt = {
        ...where.createdAt,
        [Op.lte]: new Date(endDate + ' 23:59:59'),
      };
    }

    // Query with pagination
    const { count, rows } = await IncomeRecord.findAndCountAll({
      where,
      include: [
        {
          model: Member,
          as: 'member',
          attributes: ['id', 'name', 'phone'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Income records retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get income records error:', error);
    errorResponse(res, error);
  }
}

export async function getExpenseRecords(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      search,
      category,
      startDate,
      endDate,
    } = req.query as GetFinanceRecordsQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    // Build where clause
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { description: { [Op.like]: `%${search}%` } },
        { category: { [Op.like]: `%${search}%` } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (startDate) {
      where.createdAt = {
        ...where.createdAt,
        [Op.gte]: new Date(startDate),
      };
    }

    if (endDate) {
      where.createdAt = {
        ...where.createdAt,
        [Op.lte]: new Date(endDate + ' 23:59:59'),
      };
    }

    // Query with pagination
    const { count, rows } = await ExpenseRecord.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Expense records retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get expense records error:', error);
    errorResponse(res, error);
  }
}

export async function createIncomeRecord(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      memberId,
      amount,
      paymentMethod,
      description,
      category,
    } = req.body as CreateIncomeRecordBody;

    // Validate required fields
    if (!amount || amount <= 0) {
      badRequestResponse(res, 'Amount is required and must be greater than 0');
      return;
    }

    // Create income record
    const incomeRecord = await IncomeRecord.create({
      memberId,
      amount,
      paymentMethod,
      description,
      category,
    });

    // Fetch created record with associations
    const createdRecord = await IncomeRecord.findByPk(incomeRecord.id, {
      include: [
        {
          model: Member,
          as: 'member',
          attributes: ['id', 'name', 'phone'],
        },
      ],
    });

    successResponse(res, 'Income record created successfully', createdRecord, 201);
  } catch (error) {
    console.error('Create income record error:', error);
    errorResponse(res, error);
  }
}

export async function createExpenseRecord(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      amount,
      paymentMethod,
      description,
      category,
    } = req.body as CreateExpenseRecordBody;

    // Validate required fields
    if (!amount || amount <= 0) {
      badRequestResponse(res, 'Amount is required and must be greater than 0');
      return;
    }

    // Create expense record
    const expenseRecord = await ExpenseRecord.create({
      amount,
      paymentMethod,
      description,
      category,
    });

    successResponse(res, 'Expense record created successfully', expenseRecord, 201);
  } catch (error) {
    console.error('Create expense record error:', error);
    errorResponse(res, error);
  }
}

export async function deleteIncomeRecord(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const recordId = parseInt(String(id), 10);

    if (isNaN(recordId)) {
      badRequestResponse(res, 'Invalid record ID');
      return;
    }

    const record = await IncomeRecord.findByPk(recordId);

    if (!record) {
      notFoundResponse(res, 'Income record not found');
      return;
    }

    // Delete record
    await record.destroy();

    successResponse(res, 'Income record deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete income record error:', error);
    errorResponse(res, error);
  }
}

export async function deleteExpenseRecord(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const recordId = parseInt(String(id), 10);

    if (isNaN(recordId)) {
      badRequestResponse(res, 'Invalid record ID');
      return;
    }

    const record = await ExpenseRecord.findByPk(recordId);

    if (!record) {
      notFoundResponse(res, 'Expense record not found');
      return;
    }

    // Delete record
    await record.destroy();

    successResponse(res, 'Expense record deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete expense record error:', error);
    errorResponse(res, error);
  }
}

export async function getFinanceReport(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      startDate,
      endDate,
      groupBy = 'day',
    } = req.query as GetFinanceReportQuery;

    // Build date filter
    const incomeWhere: any = {};
    const expenseWhere: any = {};

    if (startDate) {
      incomeWhere.createdAt = {
        ...incomeWhere.createdAt,
        [Op.gte]: new Date(startDate),
      };
      expenseWhere.createdAt = {
        ...expenseWhere.createdAt,
        [Op.gte]: new Date(startDate),
      };
    }

    if (endDate) {
      incomeWhere.createdAt = {
        ...incomeWhere.createdAt,
        [Op.lte]: new Date(endDate + ' 23:59:59'),
      };
      expenseWhere.createdAt = {
        ...expenseWhere.createdAt,
        [Op.lte]: new Date(endDate + ' 23:59:59'),
      };
    }

    // Get total income
    const totalIncome = await IncomeRecord.sum('amount', {
      where: incomeWhere,
    }) || 0;

    // Get total expense
    const totalExpense = await ExpenseRecord.sum('amount', {
      where: expenseWhere,
    }) || 0;

    // Calculate net profit
    const netProfit = Number(totalIncome) - Number(totalExpense);

    // Get income by category
    const incomeByCategory = await IncomeRecord.findAll({
      where: incomeWhere,
      attributes: [
        'category',
        [fn('SUM', col('amount')), 'total'],
      ],
      group: ['category'],
      raw: true,
    });

    // Get expense by category
    const expenseByCategory = await ExpenseRecord.findAll({
      where: expenseWhere,
      attributes: [
        'category',
        [fn('SUM', col('amount')), 'total'],
      ],
      group: ['category'],
      raw: true,
    });

    // Get trend data (group by day/month/year)
    let dateFormat: string;
    let dateGroup: string;

    switch (groupBy) {
      case 'month':
        dateFormat = '%Y-%m';
        dateGroup = 'month';
        break;
      case 'year':
        dateFormat = '%Y';
        dateGroup = 'year';
        break;
      case 'day':
      default:
        dateFormat = '%Y-%m-%d';
        dateGroup = 'day';
        break;
    }

    const incomeTrend = await IncomeRecord.findAll({
      where: incomeWhere,
      attributes: [
        [fn('DATE_FORMAT', col('created_at'), dateFormat), dateGroup],
        [fn('SUM', col('amount')), 'total'],
      ],
      group: [dateGroup],
      order: [[dateGroup, 'ASC']],
      raw: true,
    });

    const expenseTrend = await ExpenseRecord.findAll({
      where: expenseWhere,
      attributes: [
        [fn('DATE_FORMAT', col('created_at'), dateFormat), dateGroup],
        [fn('SUM', col('amount')), 'total'],
      ],
      group: [dateGroup],
      order: [[dateGroup, 'ASC']],
      raw: true,
    });

    successResponse(
      res,
      'Finance report retrieved successfully',
      {
        summary: {
          totalIncome: Number(totalIncome),
          totalExpense: Number(totalExpense),
          netProfit,
        },
        incomeByCategory: incomeByCategory.map((item: any) => ({
          category: item.category || '未分类',
          total: Number(item.total),
        })),
        expenseByCategory: expenseByCategory.map((item: any) => ({
          category: item.category || '未分类',
          total: Number(item.total),
        })),
        incomeTrend: incomeTrend.map((item: any) => ({
          date: item[dateGroup],
          total: Number(item.total),
        })),
        expenseTrend: expenseTrend.map((item: any) => ({
          date: item[dateGroup],
          total: Number(item.total),
        })),
      },
      200
    );
  } catch (error) {
    console.error('Get finance report error:', error);
    errorResponse(res, error);
  }
}
