import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { CourseType } from '../models/index.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetCourseTypesQuery {
  page?: string;
  pageSize?: string;
  search?: string;
  status?: string;
}

interface CreateCourseTypeBody {
  name: string;
  durationMinutes: number;
  maxParticipants: number;
  description?: string;
  status?: 'active' | 'inactive';
}

interface UpdateCourseTypeBody {
  name?: string;
  durationMinutes?: number;
  maxParticipants?: number;
  description?: string;
  status?: 'active' | 'inactive';
}

// 获取课程类型列表
export async function getCourseTypes(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      search,
      status,
    } = req.query as GetCourseTypesQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    // 构建查询条件
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    if (status) {
      where.status = status;
    }

    // 查询分页数据
    const { count, rows } = await CourseType.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Course types retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get course types error:', error);
    errorResponse(res, error);
  }
}

// 获取单个课程类型
export async function getCourseTypeById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const courseTypeId = parseInt(String(id), 10);

    if (isNaN(courseTypeId)) {
      badRequestResponse(res, 'Invalid course type ID');
      return;
    }

    const courseType = await CourseType.findByPk(courseTypeId);

    if (!courseType) {
      notFoundResponse(res, 'Course type not found');
      return;
    }

    successResponse(res, 'Course type retrieved successfully', courseType, 200);
  } catch (error) {
    console.error('Get course type by ID error:', error);
    errorResponse(res, error);
  }
}

// 创建课程类型
export async function createCourseType(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      name,
      durationMinutes,
      maxParticipants,
      description,
      status = 'active',
    } = req.body as CreateCourseTypeBody;

    // 验证必填字段
    if (!name || !durationMinutes || !maxParticipants) {
      badRequestResponse(res, 'Name, duration minutes and max participants are required');
      return;
    }

    // 验证数值字段
    if (durationMinutes <= 0) {
      badRequestResponse(res, 'Duration minutes must be greater than 0');
      return;
    }

    if (maxParticipants <= 0) {
      badRequestResponse(res, 'Max participants must be greater than 0');
      return;
    }

    // 检查名称是否已存在
    const existingCourseType = await CourseType.findOne({ where: { name } });
    if (existingCourseType) {
      badRequestResponse(res, 'Course type name already exists');
      return;
    }

    // 创建课程类型
    const courseType = await CourseType.create({
      name,
      durationMinutes,
      maxParticipants,
      description,
      status,
    });

    successResponse(res, 'Course type created successfully', courseType, 201);
  } catch (error) {
    console.error('Create course type error:', error);
    errorResponse(res, error);
  }
}

// 更新课程类型
export async function updateCourseType(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const courseTypeId = parseInt(String(id), 10);

    if (isNaN(courseTypeId)) {
      badRequestResponse(res, 'Invalid course type ID');
      return;
    }

    const courseType = await CourseType.findByPk(courseTypeId);

    if (!courseType) {
      notFoundResponse(res, 'Course type not found');
      return;
    }

    const {
      name,
      durationMinutes,
      maxParticipants,
      description,
      status,
    } = req.body as UpdateCourseTypeBody;

    // 检查名称是否已被其他课程类型使用
    if (name && name !== courseType.name) {
      const existingCourseType = await CourseType.findOne({ where: { name } });
      if (existingCourseType) {
        badRequestResponse(res, 'Course type name already exists');
        return;
      }
    }

    // 验证数值字段
    if (durationMinutes !== undefined && durationMinutes <= 0) {
      badRequestResponse(res, 'Duration minutes must be greater than 0');
      return;
    }

    if (maxParticipants !== undefined && maxParticipants <= 0) {
      badRequestResponse(res, 'Max participants must be greater than 0');
      return;
    }

    // 更新课程类型
    await courseType.update({
      name,
      durationMinutes,
      maxParticipants,
      description,
      status,
    });

    successResponse(res, 'Course type updated successfully', courseType, 200);
  } catch (error) {
    console.error('Update course type error:', error);
    errorResponse(res, error);
  }
}

// 删除课程类型
export async function deleteCourseType(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const courseTypeId = parseInt(String(id), 10);

    if (isNaN(courseTypeId)) {
      badRequestResponse(res, 'Invalid course type ID');
      return;
    }

    const courseType = await CourseType.findByPk(courseTypeId);

    if (!courseType) {
      notFoundResponse(res, 'Course type not found');
      return;
    }

    // 检查是否有课程使用此课程类型
    const courseCount = await (courseType as any).countCourses();
    if (courseCount > 0) {
      badRequestResponse(res, 'Cannot delete course type that is being used by courses');
      return;
    }

    // 删除课程类型
    await courseType.destroy();

    successResponse(res, 'Course type deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete course type error:', error);
    errorResponse(res, error);
  }
}

// 获取所有活跃课程类型（用于下拉选择）
export async function getActiveCourseTypes(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const courseTypes = await CourseType.findAll({
      where: { status: 'active' },
      order: [['name', 'ASC']],
    });

    successResponse(res, 'Active course types retrieved successfully', courseTypes, 200);
  } catch (error) {
    console.error('Get active course types error:', error);
    errorResponse(res, error);
  }
}
