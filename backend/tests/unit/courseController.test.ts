import { Request, Response } from 'express';
import * as courseController from '../../src/controllers/courseController.js';
import { CourseType, Course, CourseBooking, Member } from '../../src/models/index.js';

// Mock dependencies
jest.mock('../../src/models/index.js', () => ({
  CourseType: {
    findAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  },
  Course: {
    findAndCountAll: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  },
  CourseBooking: {
    findAll: jest.fn(),
    create: jest.fn(),
  },
  Member: {},
}));

jest.mock('../../src/utils/response.js', () => ({
  successResponse: jest.fn(),
  badRequestResponse: jest.fn(),
  notFoundResponse: jest.fn(),
  errorResponse: jest.fn(),
}));

describe('CourseController', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe('getCourseTypes', () => {
    it('should return course types list', async () => {
      const mockCourseTypes = [
        { id: 1, name: 'Yoga' },
        { id: 2, name: 'Pilates' },
      ];
      (CourseType.findAll as jest.Mock).mockResolvedValue(mockCourseTypes);
      
      mockReq = { query: {} };

      await courseController.getCourseTypes(mockReq as Request, mockRes as Response);

      expect(CourseType.findAll).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Course types retrieved successfully',
        mockCourseTypes,
        200
      );
    });
  });

  describe('getCourses', () => {
    it('should return paginated courses list', async () => {
      const mockCourses = {
        count: 2,
        rows: [
          { id: 1, courseTypeId: 1 },
          { id: 2, courseTypeId: 2 },
        ],
      };
      (Course.findAndCountAll as jest.Mock).mockResolvedValue(mockCourses);
      
      mockReq = { query: { page: '1', pageSize: '10' } };

      await courseController.getCourses(mockReq as Request, mockRes as Response);

      expect(Course.findAndCountAll).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Courses retrieved successfully',
        expect.objectContaining({
          items: mockCourses.rows,
          total: 2,
        }),
        200
      );
    });
  });

  describe('createCourse', () => {
    it('should create course successfully', async () => {
      const mockCourse = { id: 1, courseTypeId: 1, coachId: 1 };
      (Course.create as jest.Mock).mockResolvedValue(mockCourse);
      (Course.findByPk as jest.Mock).mockResolvedValue(mockCourse);
      
      mockReq = { body: { courseTypeId: 1, coachId: 1, startTime: '2026-05-26T10:00:00Z', endTime: '2026-05-26T11:00:00Z' } };

      await courseController.createCourse(mockReq as Request, mockRes as Response);

      expect(Course.create).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Course created successfully',
        mockCourse,
        201
      );
    });
  });

  describe('updateCourse', () => {
    it('should update course successfully', async () => {
      const mockCourse = { 
        id: 1, 
        update: jest.fn(),
      };
      (Course.findByPk as jest.Mock).mockResolvedValue(mockCourse);
      (Course.findByPk as jest.Mock).mockResolvedValueOnce(mockCourse).mockResolvedValueOnce({ ...mockCourse, status: 'completed' });
      
      mockReq = { params: { id: '1' }, body: { status: 'completed' } };

      await courseController.updateCourse(mockReq as Request, mockRes as Response);

      expect(mockCourse.update).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Course updated successfully',
        expect.anything(),
        200
      );
    });
  });

  describe('deleteCourse', () => {
    it('should delete course successfully', async () => {
      const mockCourse = { 
        id: 1, 
        destroy: jest.fn(),
      };
      (Course.findByPk as jest.Mock).mockResolvedValue(mockCourse);
      
      mockReq = { params: { id: '1' } };

      await courseController.deleteCourse(mockReq as Request, mockRes as Response);

      expect(mockCourse.destroy).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Course deleted successfully',
        null,
        200
      );
    });
  });
});
