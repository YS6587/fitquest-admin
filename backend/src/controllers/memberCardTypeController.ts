import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { MemberCardType } from '../models/index.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetMemberCardTypesQuery {
  page?: string;
  pageSize?: string;
  search?: string;
  status?: string;
}

interface CreateMemberCardTypeBody {
  name: string;
  durationDays: number;
  price: number;
  description?: string;
  status?: 'active' | 'inactive';
}

interface UpdateMemberCardTypeBody {
  name?: string;
  durationDays?: number;
  price?: number;
  description?: string;
  status?: 'active' | 'inactive';
}

// 获取会员卡类型列表
export async function getMemberCardTypes(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      search,
      status,
    } = req.query as GetMemberCardTypesQuery;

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
    const { count, rows } = await MemberCardType.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Member card types retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get member card types error:', error);
    errorResponse(res, error);
  }
}

// 获取单个会员卡类型
export async function getMemberCardTypeById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const cardTypeId = parseInt(String(id), 10);

    if (isNaN(cardTypeId)) {
      badRequestResponse(res, 'Invalid card type ID');
      return;
    }

    const cardType = await MemberCardType.findByPk(cardTypeId);

    if (!cardType) {
      notFoundResponse(res, 'Member card type not found');
      return;
    }

    successResponse(res, 'Member card type retrieved successfully', cardType, 200);
  } catch (error) {
    console.error('Get member card type by ID error:', error);
    errorResponse(res, error);
  }
}

// 创建会员卡类型
export async function createMemberCardType(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      name,
      durationDays,
      price,
      description,
      status = 'active',
    } = req.body as CreateMemberCardTypeBody;

    // 验证必填字段
    if (!name || !durationDays || !price) {
      badRequestResponse(res, 'Name, duration days and price are required');
      return;
    }

    // 验证数值字段
    if (durationDays <= 0) {
      badRequestResponse(res, 'Duration days must be greater than 0');
      return;
    }

    if (price < 0) {
      badRequestResponse(res, 'Price must be greater than or equal to 0');
      return;
    }

    // 检查名称是否已存在
    const existingCardType = await MemberCardType.findOne({ where: { name } });
    if (existingCardType) {
      badRequestResponse(res, 'Card type name already exists');
      return;
    }

    // 创建会员卡类型
    const cardType = await MemberCardType.create({
      name,
      durationDays,
      price,
      description,
      status,
    });

    successResponse(res, 'Member card type created successfully', cardType, 201);
  } catch (error) {
    console.error('Create member card type error:', error);
    errorResponse(res, error);
  }
}

// 更新会员卡类型
export async function updateMemberCardType(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const cardTypeId = parseInt(String(id), 10);

    if (isNaN(cardTypeId)) {
      badRequestResponse(res, 'Invalid card type ID');
      return;
    }

    const cardType = await MemberCardType.findByPk(cardTypeId);

    if (!cardType) {
      notFoundResponse(res, 'Member card type not found');
      return;
    }

    const {
      name,
      durationDays,
      price,
      description,
      status,
    } = req.body as UpdateMemberCardTypeBody;

    // 检查名称是否已被其他卡类型使用
    if (name && name !== cardType.name) {
      const existingCardType = await MemberCardType.findOne({ where: { name } });
      if (existingCardType) {
        badRequestResponse(res, 'Card type name already exists');
        return;
      }
    }

    // 验证数值字段
    if (durationDays !== undefined && durationDays <= 0) {
      badRequestResponse(res, 'Duration days must be greater than 0');
      return;
    }

    if (price !== undefined && price < 0) {
      badRequestResponse(res, 'Price must be greater than or equal to 0');
      return;
    }

    // 更新会员卡类型
    await cardType.update({
      name,
      durationDays,
      price,
      description,
      status,
    });

    successResponse(res, 'Member card type updated successfully', cardType, 200);
  } catch (error) {
    console.error('Update member card type error:', error);
    errorResponse(res, error);
  }
}

// 删除会员卡类型
export async function deleteMemberCardType(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const cardTypeId = parseInt(String(id), 10);

    if (isNaN(cardTypeId)) {
      badRequestResponse(res, 'Invalid card type ID');
      return;
    }

    const cardType = await MemberCardType.findByPk(cardTypeId);

    if (!cardType) {
      notFoundResponse(res, 'Member card type not found');
      return;
    }

    // 检查是否有会员使用此卡类型
    const memberCount = await (cardType as any).countMembers();
    if (memberCount > 0) {
      badRequestResponse(res, 'Cannot delete card type that is being used by members');
      return;
    }

    // 删除会员卡类型
    await cardType.destroy();

    successResponse(res, 'Member card type deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete member card type error:', error);
    errorResponse(res, error);
  }
}

// 获取所有活跃会员卡类型（用于下拉选择）
export async function getActiveMemberCardTypes(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const cardTypes = await MemberCardType.findAll({
      where: { status: 'active' },
      order: [['name', 'ASC']],
    });

    successResponse(res, 'Active member card types retrieved successfully', cardTypes, 200);
  } catch (error) {
    console.error('Get active member card types error:', error);
    errorResponse(res, error);
  }
}
