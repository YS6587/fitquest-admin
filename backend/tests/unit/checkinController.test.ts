import { Request, Response } from 'express';
import * as checkinController from '../../src/controllers/checkinController.js';
import { Checkin, Member, Course, CourseBooking } from '../../src/models/index.js';

// Mock dependencies
jest.mock('../../src/models/index.js', () => ({
  Checkin: {
    findAndCountAll: jest.fn(),
    findByPk: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  },
  Member: {
    findByPk: jest.fn(),
  },
  Course: {},
  CourseBooking: {},
}));

jest.mock('../../src/utils/response.js', () => ({
  successResponse: jest.fn(),
  badRequestResponse: jest.fn(),
  notFoundResponse: jest.fn(),
  errorResponse: jest.fn(),
}));

describe('CheckinController', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe('getCheckins', () => {
    it('should return paginated check-in records', async () => {
      const mockRecords = {
        count: 2,
        rows: [
          { id: 1, memberId: 1, checkinTime: '2026-05-26T08:00:00Z' },
          { id: 2, memberId: 2, checkinTime: '2026-05-26T09:00:00Z' },
        ],
      };
      (Checkin.findAndCountAll as jest.Mock).mockResolvedValue(mockRecords);
      
      mockReq = { query: { page: '1', pageSize: '10' } };

      await checkinController.getCheckins(mockReq as Request, mockRes as Response);

      expect(Checkin.findAndCountAll).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Checkins retrieved successfully',
        expect.objectContaining({
          items: mockRecords.rows,
          total: 2,
        }),
        200
      );
    });
  });

  describe('getCheckinById', () => {
    it('should return 404 if check-in not found', async () => {
      (Checkin.findByPk as jest.Mock).mockResolvedValue(null);
      mockReq = { params: { id: '999' } };

      await checkinController.getCheckinById(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').notFoundResponse).toHaveBeenCalledWith(
        mockRes,
        'Checkin not found'
      );
    });

    it('should return check-in if found', async () => {
      const mockCheckin = { id: 1, memberId: 1, checkinTime: '2026-05-26T08:00:00Z' };
      (Checkin.findByPk as jest.Mock).mockResolvedValue(mockCheckin);
      mockReq = { params: { id: '1' } };

      await checkinController.getCheckinById(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Checkin retrieved successfully',
        mockCheckin,
        200
      );
    });
  });

  describe('createCheckin', () => {
    it('should create check-in successfully', async () => {
      const mockMember = { id: 1, name: 'John Doe' };
      const mockCheckin = { id: 1, memberId: 1, checkinTime: '2026-05-26T08:00:00Z' };
      (Member.findByPk as jest.Mock).mockResolvedValue(mockMember);
      (Checkin.create as jest.Mock).mockResolvedValue(mockCheckin);
      (Checkin.findByPk as jest.Mock).mockResolvedValue(mockCheckin);
      
      mockReq = { body: { memberId: 1 } };

      await checkinController.createCheckin(mockReq as Request, mockRes as Response);

      expect(Checkin.create).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Checkin created successfully',
        mockCheckin,
        201
      );
    });
  });

  describe('deleteCheckin', () => {
    it('should delete check-in successfully', async () => {
      const mockCheckin = { 
        id: 1, 
        destroy: jest.fn(),
      };
      (Checkin.findByPk as jest.Mock).mockResolvedValue(mockCheckin);
      
      mockReq = { params: { id: '1' } };

      await checkinController.deleteCheckin(mockReq as Request, mockRes as Response);

      expect(mockCheckin.destroy).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Checkin deleted successfully',
        null,
        200
      );
    });
  });
});
