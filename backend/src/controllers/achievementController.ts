import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Achievement } from '../models/Achievement.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetAchievementsQuery {
  page?: string;
  pageSize?: string;
  search?: string;
  conditionType?: string;
  isActive?: string;
}

interface CreateAchievementBody {
  name: string;
  description?: string;
  icon?: string;
  conditionType: string;
  conditionValue: number;
  xpReward?: number;
  coinReward?: number;
  isActive?: boolean;
}

interface UpdateAchievementBody {
  name?: string;
  description?: string;
  icon?: string;
  conditionType?: string;
  conditionValue?: number;
  xpReward?: number;
  coinReward?: number;
  isActive?: boolean;
}

export async function getAchievements(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      search,
      conditionType,
      isActive,
    } = req.query as GetAchievementsQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    // Build where clause
    const where: any = {};

    if (search) {
      where.name = { [Op.like]: `%${search}%` };
    }

    if (conditionType) {
      where.conditionType = conditionType;
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    // Query with pagination
    const { count, rows } = await Achievement.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Achievements retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get achievements error:', error);
    errorResponse(res, error);
  }
}

export async function getAchievementById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;

    const achievement = await Achievement.findByPk(id);

    if (!achievement) {
      notFoundResponse(res, 'Achievement not found');
      return;
    }

    successResponse(res, 'Achievement retrieved successfully', achievement, 200);
  } catch (error) {
    console.error('Get achievement by ID error:', error);
    errorResponse(res, error);
  }
}

export async function createAchievement(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      name,
      description,
      icon,
      conditionType,
      conditionValue,
      xpReward,
      coinReward,
      isActive,
    } = req.body as CreateAchievementBody;

    // Validate required fields
    if (!name || !conditionType || conditionValue === undefined) {
      badRequestResponse(res, 'Name, conditionType and conditionValue are required');
      return;
    }

    // Generate ID
    const id = `ACH${Date.now()}${Math.random().toString(36).substr(2, 9)}`;

    // Create achievement
    const achievement = await Achievement.create({
      id,
      name,
      description,
      icon,
      conditionType,
      conditionValue,
      xpReward,
      coinReward,
      isActive: isActive !== undefined ? isActive : true,
    });

    // Fetch created achievement
    const createdAchievement = await Achievement.findByPk(achievement.id);

    successResponse(res, 'Achievement created successfully', createdAchievement, 201);
  } catch (error) {
    console.error('Create achievement error:', error);
    errorResponse(res, error);
  }
}

export async function updateAchievement(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;

    const achievement = await Achievement.findByPk(id);

    if (!achievement) {
      notFoundResponse(res, 'Achievement not found');
      return;
    }

    const {
      name,
      description,
      icon,
      conditionType,
      conditionValue,
      xpReward,
      coinReward,
      isActive,
    } = req.body as UpdateAchievementBody;

    // Update achievement
    await achievement.update({
      name,
      description,
      icon,
      conditionType,
      conditionValue,
      xpReward,
      coinReward,
      isActive,
    });

    // Fetch updated achievement
    const updatedAchievement = await Achievement.findByPk(id);

    successResponse(res, 'Achievement updated successfully', updatedAchievement, 200);
  } catch (error) {
    console.error('Update achievement error:', error);
    errorResponse(res, error);
  }
}

export async function deleteAchievement(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;

    const achievement = await Achievement.findByPk(id);

    if (!achievement) {
      notFoundResponse(res, 'Achievement not found');
      return;
    }

    // Delete achievement
    await achievement.destroy();

    successResponse(res, 'Achievement deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete achievement error:', error);
    errorResponse(res, error);
  }
}
