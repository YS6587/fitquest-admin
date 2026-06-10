import { Request, Response } from 'express';
import * as staffController from '../../src/controllers/staffController.js';
import { Staff, User, Role } from '../../src/models/index.js';

// Mock dependencies
jest.mock('../../src/models/index.js', () => ({
  Staff: {
    findAndCountAll: jest.fn(),
    findByPk: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  },
  User: {
    findOne: jest.fn(),
    create: jest.fn(),
  },
  Role: {},
}));

jest.mock('../../src/utils/response.js', () => ({
  successResponse: jest.fn(),
  badRequestResponse: jest.fn(),
  notFoundResponse: jest.fn(),
  errorResponse: jest.fn(),
}));

describe('StaffController', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe('getStaffList', () => {
    it('should return paginated staff list', async () => {
      const mockStaff = {
        count: 2,
        rows: [
          { id: 1, name: 'Coach John', position: 'coach' },
          { id: 2, name: 'Coach Jane', position: 'coach' },
        ],
      };
      (Staff.findAndCountAll as jest.Mock).mockResolvedValue(mockStaff);
      
      mockReq = { query: { page: '1', pageSize: '10' } };

      await staffController.getStaffList(mockReq as Request, mockRes as Response);

      expect(Staff.findAndCountAll).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Staff list retrieved successfully',
        expect.objectContaining({
          items: mockStaff.rows,
          total: 2,
        }),
        200
      );
    });
  });

  describe('getStaffById', () => {
    it('should return 404 if staff not found', async () => {
      (Staff.findByPk as jest.Mock).mockResolvedValue(null);
      mockReq = { params: { id: '999' } };

      await staffController.getStaffById(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').notFoundResponse).toHaveBeenCalledWith(
        mockRes,
        'Staff not found'
      );
    });

    it('should return staff if found', async () => {
      const mockStaff = { id: 1, name: 'Coach John', role: 'coach' };
      (Staff.findByPk as jest.Mock).mockResolvedValue(mockStaff);
      mockReq = { params: { id: '1' } };

      await staffController.getStaffById(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Staff retrieved successfully',
        mockStaff,
        200
      );
    });
  });

  describe('createStaff', () => {
    it('should create staff successfully', async () => {
      (Staff.findOne as jest.Mock).mockResolvedValue(null);
      const mockStaff = { id: 1, name: 'Coach John', position: 'coach' };
      (Staff.create as jest.Mock).mockResolvedValue(mockStaff);
      (Staff.findByPk as jest.Mock).mockResolvedValue(mockStaff);
      
      mockReq = { body: { name: 'Coach John', position: 'coach', hireDate: '2026-05-26' } };

      await staffController.createStaff(mockReq as Request, mockRes as Response);

      expect(Staff.create).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Staff created successfully',
        mockStaff,
        201
      );
    });
  });

  describe('updateStaff', () => {
    it('should update staff successfully', async () => {
      const mockStaff = { 
        id: 1, 
        update: jest.fn(),
      };
      (Staff.findByPk as jest.Mock).mockResolvedValue(mockStaff);
      (Staff.findByPk as jest.Mock).mockResolvedValueOnce(mockStaff).mockResolvedValueOnce({ ...mockStaff, name: 'Updated' });
      
      mockReq = { params: { id: '1' }, body: { name: 'Updated' } };

      await staffController.updateStaff(mockReq as Request, mockRes as Response);

      expect(mockStaff.update).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Staff updated successfully',
        expect.anything(),
        200
      );
    });
  });

  describe('deleteStaff', () => {
    it('should delete staff successfully', async () => {
      const mockStaff = { 
        id: 1, 
        destroy: jest.fn(),
      };
      (Staff.findByPk as jest.Mock).mockResolvedValue(mockStaff);
      
      mockReq = { params: { id: '1' } };

      await staffController.deleteStaff(mockReq as Request, mockRes as Response);

      expect(mockStaff.destroy).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Staff deleted successfully',
        null,
        200
      );
    });
  });
});
