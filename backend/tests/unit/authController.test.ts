import { Request, Response } from 'express';
import * as authController from '../../src/controllers/authController.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

// Mock dependencies
jest.mock('jsonwebtoken');
jest.mock('bcrypt');
jest.mock('../../src/models/index.js', () => ({
  User: {
    findOne: jest.fn(),
    findByPk: jest.fn(),
    update: jest.fn(),
    save: jest.fn(),
  },
  Role: {},
  Permission: {},
}));
jest.mock('../../src/config/jwt.js', () => ({
  jwtConfig: {
    secret: 'test-secret',
    expiresIn: '7d',
  },
}));
jest.mock('../../src/utils/response.js', () => ({
  successResponse: jest.fn(),
  badRequestResponse: jest.fn(),
  unauthorizedResponse: jest.fn(),
  errorResponse: jest.fn(),
}));

describe('AuthController', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockUser: any;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockUser = {
      id: 1,
      username: 'testuser',
      password_hash: 'hashed',
      status: 'active',
      roleId: 1,
      role: { name: 'admin', permissions: [{ code: 'user:read' }] },
      validatePassword: jest.fn(),
      update: jest.fn(),
      save: jest.fn(),
    };
  });

  describe('login', () => {
    it('should return 400 if username or password is missing', async () => {
      mockReq = { body: { username: '', password: '' } };
      await authController.login(mockReq as Request, mockRes as Response);
      expect(require('../../src/utils/response.js').badRequestResponse).toHaveBeenCalledWith(
        mockRes,
        'Username and password are required'
      );
    });

    it('should return 401 if user not found', async () => {
      const { User } = require('../../src/models/index.js');
      User.findOne.mockResolvedValue(null);
      mockReq = { body: { username: 'test', password: 'pass' } };
      await authController.login(mockReq as Request, mockRes as Response);
      expect(require('../../src/utils/response.js').unauthorizedResponse).toHaveBeenCalledWith(
        mockRes,
        'Invalid username or password'
      );
    });

    it('should return 401 if account is locked', async () => {
      const { User } = require('../../src/models/index.js');
      User.findOne.mockResolvedValue({ ...mockUser, status: 'locked' });
      mockReq = { body: { username: 'test', password: 'pass' } };
      await authController.login(mockReq as Request, mockRes as Response);
      expect(require('../../src/utils/response.js').unauthorizedResponse).toHaveBeenCalledWith(
        mockRes,
        'Account is locked. Please contact administrator.'
      );
    });

    it('should return 401 if password is invalid', async () => {
      const { User } = require('../../src/models/index.js');
      User.findOne.mockResolvedValue(mockUser);
      mockUser.validatePassword.mockResolvedValue(false);
      mockReq = { body: { username: 'test', password: 'wrong' } };
      await authController.login(mockReq as Request, mockRes as Response);
      expect(require('../../src/utils/response.js').unauthorizedResponse).toHaveBeenCalledWith(
        mockRes,
        'Invalid username or password'
      );
    });

    it('should return token on successful login', async () => {
      const { User } = require('../../src/models/index.js');
      User.findOne.mockResolvedValue(mockUser);
      mockUser.validatePassword.mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue('mock-token');
      mockReq = { body: { username: 'test', password: 'pass' } };
      await authController.login(mockReq as Request, mockRes as Response);
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Login successful',
        expect.objectContaining({
          token: 'mock-token',
          refreshToken: 'mock-token',
        }),
        200
      );
    });
  });

  describe('refreshToken', () => {
    it('should return 400 if refresh token is missing', async () => {
      mockReq = { body: {} };
      await authController.refreshToken(mockReq as Request, mockRes as Response);
      expect(require('../../src/utils/response.js').badRequestResponse).toHaveBeenCalledWith(
        mockRes,
        'Refresh token is required'
      );
    });

    it('should return 401 if token is invalid', async () => {
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('invalid');
      });
      mockReq = { body: { refreshToken: 'invalid-token' } };
      await authController.refreshToken(mockReq as Request, mockRes as Response);
      expect(require('../../src/utils/response.js').unauthorizedResponse).toHaveBeenCalledWith(
        mockRes,
        'Invalid refresh token'
      );
    });

    it('should return new token on successful refresh', async () => {
      const { User } = require('../../src/models/index.js');
      User.findByPk.mockResolvedValue(mockUser);
      (jwt.verify as jest.Mock).mockReturnValue({ id: 1, type: 'refresh' });
      (jwt.sign as jest.Mock).mockReturnValue('new-token');
      mockReq = { body: { refreshToken: 'valid-refresh-token' } };
      await authController.refreshToken(mockReq as Request, mockRes as Response);
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Token refreshed successfully',
        expect.objectContaining({
          token: 'new-token',
        }),
        200
      );
    });
  });

  describe('changePassword', () => {
    it('should return 401 if user not authenticated', async () => {
      mockReq = { body: { oldPassword: 'old', newPassword: 'new123' }, user: undefined };
      await authController.changePassword(mockReq as any, mockRes as Response);
      expect(require('../../src/utils/response.js').unauthorizedResponse).toHaveBeenCalledWith(
        mockRes,
        'Authentication required'
      );
    });

    it('should return 400 if old password is invalid', async () => {
      const { User } = require('../../src/models/index.js');
      User.findByPk.mockResolvedValue(mockUser);
      mockUser.validatePassword.mockResolvedValue(false);
      mockReq = { body: { oldPassword: 'wrong', newPassword: 'new123' }, user: { id: 1, username: 'test', role: 'admin', roleId: 1, permissions: [] } };
      await authController.changePassword(mockReq as any, mockRes as Response);
      expect(require('../../src/utils/response.js').badRequestResponse).toHaveBeenCalledWith(
        mockRes,
        'Invalid old password'
      );
    });

    it('should change password successfully', async () => {
      const { User } = require('../../src/models/index.js');
      User.findByPk.mockResolvedValue(mockUser);
      mockUser.validatePassword.mockResolvedValue(true);
      mockReq = { body: { oldPassword: 'old', newPassword: 'new123' }, user: { id: 1, username: 'test', role: 'admin', roleId: 1, permissions: [] } };
      await authController.changePassword(mockReq as any, mockRes as Response);
      expect(mockUser.save).toHaveBeenCalled();
      expect(require('../../src/utils/response.js').successResponse).toHaveBeenCalledWith(
        mockRes,
        'Password changed successfully',
        null,
        200
      );
    });
  });
});
