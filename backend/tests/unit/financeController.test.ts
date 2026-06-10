import { Request, Response } from 'express';
import * as financeController from '../../src/controllers/financeController.js';
import { IncomeRecord, ExpenseRecord } from '../../src/models/index.js';

// Mock dependencies
jest.mock('../../src/models/index.js', () => ({
  IncomeRecord: {
    findAndCountAll: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    sum: jest.fn(),
  },
  ExpenseRecord: {
    findAndCountAll: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    sum: jest.fn(),
  },
}));

jest.mock('../../src/utils/response.js', () => ({
  successResponse: jest.fn(),
  badRequestResponse: jest.fn(),
  notFoundResponse: jest.fn(),
  errorResponse: jest.fn(),
}));

describe('FinanceController', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe('getIncomeRecords', () => {
    it('should return paginated income records', async () => {
      const mockRecords = {
        count: 2,
        rows: [
          { id: 1, amount: 1000, type: 'member_fee' },
          { id: 2, amount: 500, type: 'pt_fee' },
        ],
      };
      (IncomeRecord.findAndCountAll as jest.Mock).mockResolvedValue(mockRecords);
      
      mockReq = { query: { page: '1', pageSize: '10' } };

      await financeController.getIncomeRecords(mockReq as Request, mockRes as Response);

      expect(IncomeRecord.findAndCountAll).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Income records retrieved successfully',
        expect.objectContaining({
          items: mockRecords.rows,
          total: 2,
        }),
        200
      );
    });
  });

  describe('getExpenseRecords', () => {
    it('should return paginated expense records', async () => {
      const mockRecords = {
        count: 2,
        rows: [
          { id: 1, amount: 500, type: 'rent' },
          { id: 2, amount: 300, type: 'utility' },
        ],
      };
      (ExpenseRecord.findAndCountAll as jest.Mock).mockResolvedValue(mockRecords);
      
      mockReq = { query: { page: '1', pageSize: '10' } };

      await financeController.getExpenseRecords(mockReq as Request, mockRes as Response);

      expect(ExpenseRecord.findAndCountAll).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Expense records retrieved successfully',
        expect.objectContaining({
          items: mockRecords.rows,
          total: 2,
        }),
        200
      );
    });
  });

  describe('createIncomeRecord', () => {
    it('should create income record successfully', async () => {
      const mockIncome = { id: 1, amount: 1000, type: 'member_fee' };
      (IncomeRecord.create as jest.Mock).mockResolvedValue(mockIncome);
      (IncomeRecord.findByPk as jest.Mock).mockResolvedValue(mockIncome);
      
      mockReq = { body: { amount: 1000, type: 'member_fee', date: '2026-05-26' } };

      await financeController.createIncomeRecord(mockReq as Request, mockRes as Response);

      expect(IncomeRecord.create).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Income record created successfully',
        mockIncome,
        201
      );
    });
  });

  describe('createExpenseRecord', () => {
    it('should create expense record successfully', async () => {
      const mockExpense = { id: 1, amount: 500, type: 'rent' };
      (ExpenseRecord.create as jest.Mock).mockResolvedValue(mockExpense);
      (ExpenseRecord.findByPk as jest.Mock).mockResolvedValue(mockExpense);
      
      mockReq = { body: { amount: 500, type: 'rent', date: '2026-05-26' } };

      await financeController.createExpenseRecord(mockReq as Request, mockRes as Response);

      expect(ExpenseRecord.create).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Expense record created successfully',
        mockExpense,
        201
      );
    });
  });

  describe('deleteIncomeRecord', () => {
    it('should delete income record successfully', async () => {
      const mockIncome = { 
        id: 1, 
        destroy: jest.fn(),
      };
      (IncomeRecord.findByPk as jest.Mock).mockResolvedValue(mockIncome);
      
      mockReq = { params: { id: '1' } };

      await financeController.deleteIncomeRecord(mockReq as Request, mockRes as Response);

      expect(mockIncome.destroy).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Income record deleted successfully',
        null,
        200
      );
    });
  });

  describe('deleteExpenseRecord', () => {
    it('should delete expense record successfully', async () => {
      const mockExpense = { 
        id: 1, 
        destroy: jest.fn(),
      };
      (ExpenseRecord.findByPk as jest.Mock).mockResolvedValue(mockExpense);
      
      mockReq = { params: { id: '1' } };

      await financeController.deleteExpenseRecord(mockReq as Request, mockRes as Response);

      expect(mockExpense.destroy).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Expense record deleted successfully',
        null,
        200
      );
    });
  });

  describe('getFinanceReport', () => {
    it('should return finance report', async () => {
      const mockIncome = [{ id: 1, amount: 1000 }];
      const mockExpense = [{ id: 1, amount: 500 }];
      (IncomeRecord.findAll as jest.Mock).mockResolvedValue(mockIncome);
      (ExpenseRecord.findAll as jest.Mock).mockResolvedValue(mockExpense);
      
      mockReq = { query: { startDate: '2026-05-01', endDate: '2026-05-31' } };

      await financeController.getFinanceReport(mockReq as Request, mockRes as Response);

      expect(IncomeRecord.findAll).toHaveBeenCalled();
      expect(ExpenseRecord.findAll).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Finance report retrieved successfully',
        expect.anything(),
        200
      );
    });
  });
});
