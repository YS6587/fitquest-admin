import { Request, Response } from 'express';
import * as memberController from '../../src/controllers/memberController.js';
import { Member, MemberCardType, Transaction } from '../../src/models/index.js';

// Mock dependencies
jest.mock('../../src/models/index.js', () => ({
  Member: {
    findAndCountAll: jest.fn(),
    findByPk: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  },
  MemberCardType: {},
  Transaction: {
    findAll: jest.fn(),
  },
}));

jest.mock('../../src/utils/response.js', () => ({
  successResponse: jest.fn(),
  badRequestResponse: jest.fn(),
  notFoundResponse: jest.fn(),
  errorResponse: jest.fn(),
}));

describe('MemberController', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    mockRes = {
      status: mockStatus,
      json: mockJson,
    };
  });

  describe('getMembers', () => {
    it('should return paginated members list', async () => {
      const mockMembers = {
        count: 2,
        rows: [
          { id: 1, name: 'John Doe', phone: '1234567890' },
          { id: 2, name: 'Jane Smith', phone: '0987654321' },
        ],
      };
      (Member.findAndCountAll as jest.Mock).mockResolvedValue(mockMembers);
      
      mockReq = {
        query: { page: '1', pageSize: '10' },
      };

      await memberController.getMembers(mockReq as Request, mockRes as Response);

      expect(Member.findAndCountAll).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Members retrieved successfully',
        expect.objectContaining({
          items: mockMembers.rows,
          total: 2,
          page: 1,
          pageSize: 10,
        }),
        200
      );
    });

    it('should filter members by search term', async () => {
      const mockMembers = { count: 1, rows: [{ id: 1, name: 'John Doe', phone: '1234567890' }] };
      (Member.findAndCountAll as jest.Mock).mockResolvedValue(mockMembers);
      
      mockReq = {
        query: { page: '1', pageSize: '10', search: 'John' },
      };

      await memberController.getMembers(mockReq as Request, mockRes as Response);

      expect(Member.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            [Symbol.for('or')]: expect.any(Array),
          }),
        })
      );
    });
  });

  describe('getMemberById', () => {
    it('should return 400 if id is invalid', async () => {
      mockReq = { params: { id: 'abc' } };

      await memberController.getMemberById(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').badRequestResponse).toHaveBeenCalledWith(
        mockRes,
        'Invalid member ID'
      );
    });

    it('should return 404 if member not found', async () => {
      (Member.findByPk as jest.Mock).mockResolvedValue(null);
      mockReq = { params: { id: '999' } };

      await memberController.getMemberById(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').notFoundResponse).toHaveBeenCalledWith(
        mockRes,
        'Member not found'
      );
    });

    it('should return member if found', async () => {
      const mockMember = { id: 1, name: 'John Doe', phone: '1234567890' };
      (Member.findByPk as jest.Mock).mockResolvedValue(mockMember);
      mockReq = { params: { id: '1' } };

      await memberController.getMemberById(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Member retrieved successfully',
        mockMember,
        200
      );
    });
  });

  describe('createMember', () => {
    it('should return 400 if name or phone is missing', async () => {
      mockReq = { body: { name: '', phone: '' } };

      await memberController.createMember(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').badRequestResponse).toHaveBeenCalledWith(
        mockRes,
        'Name and phone are required'
      );
    });

    it('should return 400 if phone already exists', async () => {
      (Member.findOne as jest.Mock).mockResolvedValue({ id: 1, phone: '1234567890' });
      mockReq = { body: { name: 'John', phone: '1234567890' } };

      await memberController.createMember(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').badRequestResponse).toHaveBeenCalledWith(
        mockRes,
        'Phone number already registered'
      );
    });

    it('should create member successfully', async () => {
      (Member.findOne as jest.Mock).mockResolvedValue(null);
      const mockMember = { id: 1, name: 'John Doe', phone: '1234567890' };
      (Member.create as jest.Mock).mockResolvedValue(mockMember);
      (Member.findByPk as jest.Mock).mockResolvedValue(mockMember);
      
      mockReq = { body: { name: 'John Doe', phone: '1234567890' } };

      await memberController.createMember(mockReq as Request, mockRes as Response);

      expect(Member.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'John Doe',
          phone: '1234567890',
          status: 'active',
        })
      );
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Member created successfully',
        mockMember,
        201
      );
    });
  });

  describe('updateMember', () => {
    it('should return 400 if id is invalid', async () => {
      mockReq = { params: { id: 'abc' }, body: {} };

      await memberController.updateMember(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').badRequestResponse).toHaveBeenCalledWith(
        mockRes,
        'Invalid member ID'
      );
    });

    it('should return 404 if member not found', async () => {
      (Member.findByPk as jest.Mock).mockResolvedValue(null);
      mockReq = { params: { id: '999' }, body: {} };

      await memberController.updateMember(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').notFoundResponse).toHaveBeenCalledWith(
        mockRes,
        'Member not found'
      );
    });

    it('should update member successfully', async () => {
      const mockMember = { 
        id: 1, 
        name: 'John Doe', 
        phone: '1234567890',
        update: jest.fn(),
      };
      (Member.findByPk as jest.Mock).mockResolvedValue(mockMember);
      (Member.findOne as jest.Mock).mockResolvedValue(null);
      (Member.findByPk as jest.Mock).mockResolvedValueOnce(mockMember).mockResolvedValueOnce({ ...mockMember, name: 'John Updated' });
      
      mockReq = { 
        params: { id: '1' }, 
        body: { name: 'John Updated' } 
      };

      await memberController.updateMember(mockReq as Request, mockRes as Response);

      expect(mockMember.update).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'John Updated',
        })
      );
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Member updated successfully',
        expect.anything(),
        200
      );
    });
  });

  describe('deleteMember', () => {
    it('should return 400 if id is invalid', async () => {
      mockReq = { params: { id: 'abc' } };

      await memberController.deleteMember(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').badRequestResponse).toHaveBeenCalledWith(
        mockRes,
        'Invalid member ID'
      );
    });

    it('should return 404 if member not found', async () => {
      (Member.findByPk as jest.Mock).mockResolvedValue(null);
      mockReq = { params: { id: '999' } };

      await memberController.deleteMember(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').notFoundResponse).toHaveBeenCalledWith(
        mockRes,
        'Member not found'
      );
    });

    it('should delete member successfully', async () => {
      const mockMember = { 
        id: 1, 
        destroy: jest.fn(),
      };
      (Member.findByPk as jest.Mock).mockResolvedValue(mockMember);
      
      mockReq = { params: { id: '1' } };

      await memberController.deleteMember(mockReq as Request, mockRes as Response);

      expect(mockMember.destroy).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Member deleted successfully',
        null,
        200
      );
    });
  });

  describe('getMemberTransactions', () => {
    it('should return 400 if id is invalid', async () => {
      mockReq = { params: { id: 'abc' } };

      await memberController.getMemberTransactions(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').badRequestResponse).toHaveBeenCalledWith(
        mockRes,
        'Invalid member ID'
      );
    });

    it('should return 404 if member not found', async () => {
      (Member.findByPk as jest.Mock).mockResolvedValue(null);
      mockReq = { params: { id: '999' } };

      await memberController.getMemberTransactions(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').notFoundResponse).toHaveBeenCalledWith(
        mockRes,
        'Member not found'
      );
    });

    it('should return member transactions', async () => {
      const mockMember = { id: 1 };
      const mockTransactions = [
        { id: 1, memberId: 1, amount: 100 },
        { id: 2, memberId: 1, amount: 200 },
      ];
      (Member.findByPk as jest.Mock).mockResolvedValue(mockMember);
      (Transaction.findAll as jest.Mock).mockResolvedValue(mockTransactions);
      
      mockReq = { params: { id: '1' } };

      await memberController.getMemberTransactions(mockReq as Request, mockRes as Response);

      expect(Transaction.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { memberId: 1 },
        })
      );
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Transactions retrieved successfully',
        mockTransactions,
        200
      );
    });
  });
});
