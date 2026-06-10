import { Request, Response } from 'express';
import { sequelize } from '../config/database.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetTasksQuery {
  page?: string;
  pageSize?: string;
  status?: string;
  keyword?: string;
}

const difficultyMap: Record<string, { level: number; text: string }> = {
  easy: { level: 1, text: '简单' },
  medium: { level: 2, text: '中等' },
  hard: { level: 3, text: '困难' },
  expert: { level: 4, text: '专家' },
};

const verificationTypeMap: Record<string, string> = {
  self_report: '自主申报',
  photo_upload: '拍照上传',
  call_log: '通话记录',
  customer_confirm: '客户确认',
  manager_approve: '经理审批',
  system_record: '系统记录',
  system_calculation: '系统计算',
  system_ranking: '系统排名',
};

function transformTask(task: any) {
  const diff = difficultyMap[task.difficulty] || { level: 1, text: '简单' };
  const vType = task.verification_type || task.verificationType || 'self_report';
  return {
    id: task.id,
    name: task.name || task.title || '',
    title: task.title || task.name || '',
    desc: task.desc || task.description || '',
    description: task.description || task.desc || '',
    icon: task.icon || '📋',
    type: task.type || 'daily',
    category: task.category || '',
    difficulty: diff.level,
    difficultyText: diff.text,
    xp: task.xp || task.xp_reward || 0,
    xpReward: task.xp_reward || task.xp || 0,
    coins: task.coins || task.coin_reward || 0,
    coinReward: task.coin_reward || task.coins || 0,
    maxPerDay: task.max_per_day || task.maxPerDay || 1,
    estimatedTime: task.estimated_time || task.estimatedTime || '10分钟',
    steps: task.steps,
    tips: task.tips,
    requirements: task.requirements,
    verificationType: vType,
    verificationTypeText: verificationTypeMap[vType] || '自主申报',
    verificationConfig: task.verification_config || task.verificationConfig || null,
    status: task.status || 'active',
    isActive: task.is_active !== undefined ? task.is_active : (task.status === 'active'),
    createdAt: task.created_at || task.createdAt,
    updatedAt: task.updated_at || task.updatedAt,
  };
}

export async function getTasks(req: Request, res: Response): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      status,
      keyword,
    } = req.query as GetTasksQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    const whereParts: string[] = [];
    if (status === 'active') whereParts.push("is_active = 1");
    if (status === 'inactive') whereParts.push("is_active = 0");
    if (keyword) whereParts.push(`(title LIKE '%${keyword}%' OR description LIKE '%${keyword}%')`);

    const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';

    // Count (sequelize.query returns rows array directly)
    const countRows = await sequelize.query(
      `SELECT COUNT(*) as count FROM tasks ${whereClause}`,
      { type: 'SELECT' as any }
    ) as any[];
    const total = countRows[0]?.count || 0;

    // Tasks (only query columns that exist in the tasks table)
    const taskRows = await sequelize.query(
      `SELECT id, title, description, icon, type, category, difficulty,
        xp_reward as xp, coin_reward as coins, max_per_day,
        steps, tips,
        verification_type, verification_config,
        is_active,
        created_at, updated_at
      FROM tasks ${whereClause}
      ORDER BY created_at DESC
      LIMIT ${pageSizeNum} OFFSET ${offset}`,
      { type: 'SELECT' as any }
    ) as any[];

    const items = (taskRows || []).map(transformTask);

    successResponse(res, 'Tasks retrieved successfully', {
      items,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
    }, 200);
  } catch (error) {
    console.error('Get tasks error:', error);
    errorResponse(res, error);
  }
}

export async function getTaskById(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;

    const tasks = await sequelize.query(
      `SELECT id, title, description, icon, type, category, difficulty,
        xp_reward as xp, coin_reward as coins, max_per_day,
        steps, tips,
        verification_type, verification_config,
        is_active,
        created_at, updated_at
      FROM tasks WHERE id = ?`,
      { replacements: [id], type: 'SELECT' as any }
    ) as any[];

    if (!tasks || tasks.length === 0) {
      notFoundResponse(res, 'Task not found');
      return;
    }

    successResponse(res, 'Task retrieved successfully', transformTask(tasks[0]), 200);
  } catch (error) {
    console.error('Get task by ID error:', error);
    errorResponse(res, error);
  }
}

export async function createTask(req: Request, res: Response): Promise<void> {
  try {
    const {
      name, title, desc, description, icon,
      type = 'daily', category,
      difficulty = 1, xp = 10, coins = 5, maxPerDay = 1,
      estimatedTime, steps, tips, requirements,
      verificationType = 'self_report', verificationConfig,
      status = 'active', isActive = true,
    } = req.body;

    const taskName = name || title || '';
    const taskDesc = desc || description || '';
    if (!taskName) {
      badRequestResponse(res, 'Name is required');
      return;
    }

    // 生成任务ID
    const id = `task_${type}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

    const [result] = await sequelize.query(
      `INSERT INTO tasks (id, title, description, icon,
        type, category, difficulty, xp_reward, coin_reward, max_per_day,
        steps, tips,
        verification_type, verification_config,
        is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      {
        replacements: [
          id, taskName, taskDesc, icon || '📋',
          type, category || null, difficulty, xp, coins, maxPerDay,
          steps ? JSON.stringify(steps) : null,
          tips ? JSON.stringify(tips) : null,
          verificationType,
          verificationConfig ? JSON.stringify(verificationConfig) : null,
          isActive ? 1 : 0,
        ],
        type: 'INSERT' as any,
      }
    ) as any;

    const insertId = result?.insertId || 0;

    successResponse(res, 'Task created successfully', { id: insertId > 0 ? insertId : id }, 201);
  } catch (error) {
    console.error('Create task error:', error);
    errorResponse(res, error);
  }
}

export async function updateTask(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;

    const existing = await sequelize.query(
      'SELECT id FROM tasks WHERE id = ?',
      { replacements: [id], type: 'SELECT' as any }
    ) as any[];

    if (!existing || existing.length === 0) {
      notFoundResponse(res, 'Task not found');
      return;
    }

    const {
      name, title, desc, description, icon,
      type, category, difficulty, xp, coins, maxPerDay,
      estimatedTime, steps, tips, requirements,
      verificationType, verificationConfig,
      status, isActive,
    } = req.body;

    const updates: string[] = [];
    const replacements: any[] = [];

    if (name !== undefined || title !== undefined) {
      const val = name || title || '';
      updates.push('title = ?'); replacements.push(val);
    }
    if (desc !== undefined || description !== undefined) {
      const val = desc || description || '';
      updates.push('description = ?'); replacements.push(val);
    }
    if (icon !== undefined) { updates.push('icon = ?'); replacements.push(icon); }
    if (type !== undefined) { updates.push('type = ?'); replacements.push(type); }
    if (category !== undefined) { updates.push('category = ?'); replacements.push(category); }
    if (difficulty !== undefined) {
      updates.push('difficulty = ?');
      replacements.push(['easy', 'medium', 'hard', 'expert'][difficulty - 1] || 'easy');
    }
    if (xp !== undefined) { updates.push('xp_reward = ?'); replacements.push(xp); }
    if (coins !== undefined) { updates.push('coin_reward = ?'); replacements.push(coins); }
    if (maxPerDay !== undefined) { updates.push('max_per_day = ?'); replacements.push(maxPerDay); }
    if (steps !== undefined) { updates.push('steps = ?'); replacements.push(JSON.stringify(steps)); }
    if (tips !== undefined) { updates.push('tips = ?'); replacements.push(JSON.stringify(tips)); }
    if (verificationType !== undefined) { updates.push('verification_type = ?'); replacements.push(verificationType); }
    if (verificationConfig !== undefined) {
      updates.push('verification_config = ?');
      replacements.push(typeof verificationConfig === 'string' ? verificationConfig : JSON.stringify(verificationConfig));
    }
    if (isActive !== undefined) { updates.push('is_active = ?'); replacements.push(isActive ? 1 : 0); }

    if (updates.length === 0) {
      badRequestResponse(res, 'No fields to update');
      return;
    }

    updates.push('updated_at = NOW()');
    replacements.push(id);

    await sequelize.query(
      `UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`,
      { replacements, type: 'UPDATE' as any }
    );

    successResponse(res, 'Task updated successfully', null, 200);
  } catch (error) {
    console.error('Update task error:', error);
    errorResponse(res, error);
  }
}

export async function deleteTask(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;

    const existing = await sequelize.query(
      'SELECT id FROM tasks WHERE id = ?',
      { replacements: [id], type: 'SELECT' as any }
    ) as any[];

    if (!existing || existing.length === 0) {
      notFoundResponse(res, 'Task not found');
      return;
    }

    await sequelize.query(
      'DELETE FROM tasks WHERE id = ?',
      { replacements: [id], type: 'DELETE' as any }
    );

    successResponse(res, 'Task deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete task error:', error);
    errorResponse(res, error);
  }
}
