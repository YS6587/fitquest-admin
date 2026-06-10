import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { sequelize } from '../config/database.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';
import { v4 as uuidv4 } from 'uuid';

interface GetUsersQuery {
  page?: string;
  pageSize?: string;
  search?: string;
  role?: string;
}

interface CreateUserBody {
  phone: string;
  password: string;
  name: string;
  role?: string;
  level?: number;
  xp?: number;
  coins?: number;
  reputation?: number;
  credit_score?: number;
  skill_points?: number;
}

interface UpdateUserBody {
  phone?: string;
  password?: string;
  name?: string;
  role?: string;
  level?: number;
  xp?: number;
  coins?: number;
  reputation?: number;
  credit_score?: number;
  skill_points?: number;
}

// 查询小程序 users 表
function query(sql: string, params?: any[]): Promise<any> {
  return sequelize.query(sql, {
    replacements: params,
    type: 'SELECT' as any,
    raw: true,
  });
}

// Get users list with pagination and filters
export async function getUsers(req: Request, res: Response): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      search,
      role,
    } = req.query as GetUsersQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    let whereClause = '1=1';
    const params: any[] = [];

    if (search) {
      whereClause += ' AND (name LIKE ? OR phone LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (role) {
      whereClause += ' AND role = ?';
      params.push(role);
    }

    // Count total
    const countResult = await sequelize.query(
      `SELECT COUNT(*) as total FROM users WHERE ${whereClause}`,
      {
        replacements: params,
        type: 'SELECT' as any,
        raw: true,
      }
    );
    const total = (countResult[0] as any).total;

    // Query with pagination
    const rows = await sequelize.query(
      `SELECT id, phone, name, role, level, xp, coins, reputation, credit_score, skill_points, login_days, created_at, last_login, wechat_open_id FROM users WHERE ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      {
        replacements: [...params, pageSizeNum, offset],
        type: 'SELECT' as any,
        raw: true,
      }
    );

    successResponse(
      res,
      'Users retrieved successfully',
      {
        items: rows,
        total,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get users error:', error);
    errorResponse(res, error);
  }
}

// Get user by ID
export async function getUserById(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;

    const rows = await sequelize.query(
      `SELECT id, phone, name, role, level, xp, coins, reputation, credit_score, skill_points, login_days, created_at, last_login, wechat_open_id FROM users WHERE id = ? LIMIT 1`,
      {
        replacements: [id],
        type: 'SELECT' as any,
        raw: true,
      }
    );

    const user = (rows as any[])[0];
    if (!user) {
      notFoundResponse(res, 'User not found');
      return;
    }

    successResponse(res, 'User retrieved successfully', user, 200);
  } catch (error) {
    console.error('Get user by ID error:', error);
    errorResponse(res, error);
  }
}

// Create new user
export async function createUser(req: Request, res: Response): Promise<void> {
  try {
    const {
      phone,
      password,
      name,
      role = 'summoner',
      level = 1,
      xp = 0,
      coins = 100,
      reputation = 0,
      credit_score = 100,
      skill_points = 0,
    } = req.body as CreateUserBody;

    if (!phone || !password || !name) {
      badRequestResponse(res, 'Phone, password and name are required');
      return;
    }

    // Check if phone already exists
    const existing = await sequelize.query(
      `SELECT id FROM users WHERE phone = ? LIMIT 1`,
      {
        replacements: [phone],
        type: 'SELECT' as any,
        raw: true,
      }
    );
    if ((existing as any[]).length > 0) {
      badRequestResponse(res, 'Phone number already registered');
      return;
    }

    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);
    const id = `admin_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    await sequelize.query(
      `INSERT INTO users (id, phone, password_hash, name, role, level, xp, coins, reputation, credit_score, skill_points, login_days, consecutive_failures, comeback_count, skills, achievements, created_at, last_login) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, '{}', '[]', ?, ?)`,
      {
        replacements: [id, phone, password_hash, name, role, level, xp, coins, reputation, credit_score, skill_points, now, now],
        type: 'INSERT' as any,
      }
    );

    const rows = await sequelize.query(
      `SELECT id, phone, name, role, level, xp, coins, reputation, credit_score, skill_points, login_days, created_at, last_login FROM users WHERE id = ? LIMIT 1`,
      {
        replacements: [id],
        type: 'SELECT' as any,
        raw: true,
      }
    );

    successResponse(res, 'User created successfully', (rows as any[])[0], 201);
  } catch (error) {
    console.error('Create user error:', error);
    errorResponse(res, error);
  }
}

// Update user
export async function updateUser(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;

    const check = await sequelize.query(
      `SELECT id FROM users WHERE id = ? LIMIT 1`,
      {
        replacements: [id],
        type: 'SELECT' as any,
        raw: true,
      }
    );
    if ((check as any[]).length === 0) {
      notFoundResponse(res, 'User not found');
      return;
    }

    const {
      phone,
      password,
      name,
      role,
      level,
      xp,
      coins,
      reputation,
      credit_score,
      skill_points,
    } = req.body as UpdateUserBody;

    // Check phone uniqueness
    if (phone) {
      const dup = await sequelize.query(
        `SELECT id FROM users WHERE phone = ? AND id != ? LIMIT 1`,
        {
          replacements: [phone, id],
          type: 'SELECT' as any,
          raw: true,
        }
      );
      if ((dup as any[]).length > 0) {
        badRequestResponse(res, 'Phone number already registered');
        return;
      }
    }

    const updates: string[] = [];
    const params: any[] = [];

    if (phone !== undefined) { updates.push('phone = ?'); params.push(phone); }
    if (name !== undefined) { updates.push('name = ?'); params.push(name); }
    if (role !== undefined) { updates.push('role = ?'); params.push(role); }
    if (level !== undefined) { updates.push('level = ?'); params.push(level); }
    if (xp !== undefined) { updates.push('xp = ?'); params.push(xp); }
    if (coins !== undefined) { updates.push('coins = ?'); params.push(coins); }
    if (reputation !== undefined) { updates.push('reputation = ?'); params.push(reputation); }
    if (credit_score !== undefined) { updates.push('credit_score = ?'); params.push(credit_score); }
    if (skill_points !== undefined) { updates.push('skill_points = ?'); params.push(skill_points); }

    if (password) {
      const saltRounds = 10;
      const password_hash = await bcrypt.hash(password, saltRounds);
      updates.push('password_hash = ?');
      params.push(password_hash);
    }

    if (updates.length > 0) {
      params.push(id);
      await sequelize.query(
        `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
        {
          replacements: params,
          type: 'UPDATE' as any,
        }
      );
    }

    const rows = await sequelize.query(
      `SELECT id, phone, name, role, level, xp, coins, reputation, credit_score, skill_points, login_days, created_at, last_login FROM users WHERE id = ? LIMIT 1`,
      {
        replacements: [id],
        type: 'SELECT' as any,
        raw: true,
      }
    );

    successResponse(res, 'User updated successfully', (rows as any[])[0], 200);
  } catch (error) {
    console.error('Update user error:', error);
    errorResponse(res, error);
  }
}

// Delete user
export async function deleteUser(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;

    const check = await sequelize.query(
      `SELECT id FROM users WHERE id = ? LIMIT 1`,
      {
        replacements: [id],
        type: 'SELECT' as any,
        raw: true,
      }
    );
    if ((check as any[]).length === 0) {
      notFoundResponse(res, 'User not found');
      return;
    }

    await sequelize.query(
      `DELETE FROM users WHERE id = ?`,
      {
        replacements: [id],
        type: 'DELETE' as any,
      }
    );

    successResponse(res, 'User deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete user error:', error);
    errorResponse(res, error);
  }
}
