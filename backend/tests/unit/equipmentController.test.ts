import { Request, Response } from 'express';
import * as equipmentController from '../../src/controllers/equipmentController.js';
import { Equipment, EquipmentMaintenance } from '../../src/models/index.js';

// Mock dependencies
jest.mock('../../src/models/index.js', () => ({
  Equipment: {
    findAndCountAll: jest.fn(),
    findByPk: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  },
  EquipmentMaintenance: {
    findAll: jest.fn(),
    create: jest.fn(),
  },
}));

jest.mock('../../src/utils/response.js', () => ({
  successResponse: jest.fn(),
  badRequestResponse: jest.fn(),
  notFoundResponse: jest.fn(),
  errorResponse: jest.fn(),
}));

describe('EquipmentController', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe('getEquipmentList', () => {
    it('should return paginated equipment list', async () => {
      const mockEquipment = {
        count: 2,
        rows: [
          { id:1, name: 'Treadmill', type: 'cardio', status: 'active' },
          { id:2, name: 'Dumbbell Set', type: 'strength', status: 'active' },
        ],
      };
      (Equipment.findAndCountAll as jest.Mock).mockResolvedValue(mockEquipment);
      
      mockReq = { query: { page: '1', pageSize: '10' } };

      await equipmentController.getEquipmentList(mockReq as Request, mockRes as Response);

      expect(Equipment.findAndCountAll).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Equipment retrieved successfully',
        expect.objectContaining({
          items: mockEquipment.rows,
          total: 2,
        }),
        200
      );
    });
  });

  describe('getEquipmentById', () => {
    it('should return 404 if equipment not found', async () => {
      (Equipment.findByPk as jest.Mock).mockResolvedValue(null);
      mockReq = { params: { id: '999' } };

      await equipmentController.getEquipmentById(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').notFoundResponse).toHaveBeenCalledWith(
        mockRes,
        'Equipment not found'
      );
    });

    it('should return equipment if found', async () => {
      const mockEquipment = { id: 1, name: 'Treadmill', status: 'active' };
      (Equipment.findByPk as jest.Mock).mockResolvedValue(mockEquipment);
      mockReq = { params: { id: '1' } };

      await equipmentController.getEquipmentById(mockReq as Request, mockRes as Response);

      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Equipment retrieved successfully',
        mockEquipment,
        200
      );
    });
  });

  describe('createEquipment', () => {
    it('should create equipment successfully', async () => {
      const mockEquipment = { id: 1, name: 'Treadmill', type: 'cardio', status: 'active' };
      (Equipment.create as jest.Mock).mockResolvedValue(mockEquipment);
      (Equipment.findByPk as jest.Mock).mockResolvedValue(mockEquipment);
      
      mockReq = { body: { name: 'Treadmill', type: 'cardio' } };

      await equipmentController.createEquipment(mockReq as Request, mockRes as Response);

      expect(Equipment.create).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Equipment created successfully',
        mockEquipment,
        201
      );
    });
  });

  describe('updateEquipment', () => {
    it('should update equipment successfully', async () => {
      const mockEquipment = { 
        id: 1, 
        update: jest.fn(),
      };
      (Equipment.findByPk as jest.Mock).mockResolvedValue(mockEquipment);
      (Equipment.findByPk as jest.Mock).mockResolvedValueOnce(mockEquipment).mockResolvedValueOnce({ ...mockEquipment, name: 'Updated' });
      
      mockReq = { params: { id: '1' }, body: { name: 'Updated' } };

      await equipmentController.updateEquipment(mockReq as Request, mockRes as Response);

      expect(mockEquipment.update).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Equipment updated successfully',
        expect.anything(),
        200
      );
    });
  });

  describe('deleteEquipment', () => {
    it('should delete equipment successfully', async () => {
      const mockEquipment = { 
        id: 1, 
        destroy: jest.fn(),
      };
      (Equipment.findByPk as jest.Mock).mockResolvedValue(mockEquipment);
      
      mockReq = { params: { id: '1' } };

      await equipmentController.deleteEquipment(mockReq as Request, mockRes as Response);

      expect(mockEquipment.destroy).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Equipment deleted successfully',
        null,
        200
      );
    });
  });
});
