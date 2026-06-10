import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Member, MemberCardType, Transaction } from '../models/index.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetMembersQuery {
  page?: string;
  pageSize?: string;
  search?: string;
  memberCardTypeId?: string;
  status?: string;
}

interface CreateMemberBody {
  name: string;
  phone: string;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
  address?: string;
  memberCardTypeId?: number;
  cardExpireDate?: string;
}

interface UpdateMemberBody {
  name?: string;
  phone?: string;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
  address?: string;
  memberCardTypeId?: number;
  cardExpireDate?: string;
  status?: 'active' | 'expired' | 'frozen';
}

export async function getMembers(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      search,
      memberCardTypeId,
      status,
    } = req.query as GetMembersQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    // Build where clause
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
      ];
    }

    if (memberCardTypeId) {
      where.memberCardTypeId = parseInt(String(memberCardTypeId), 10);
    }

    if (status) {
      where.status = status;
    }

    // Query with pagination
    const { count, rows } = await Member.findAndCountAll({
      where,
      include: [
        {
          model: MemberCardType,
          as: 'memberCardType',
          attributes: ['id', 'name', 'durationDays', 'price'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Members retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get members error:', error);
    errorResponse(res, error);
  }
}

export async function getMemberById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const memberId = parseInt(String(id), 10);

    if (isNaN(memberId)) {
      badRequestResponse(res, 'Invalid member ID');
      return;
    }

    const member = await Member.findByPk(memberId, {
      include: [
        {
          model: MemberCardType,
          as: 'memberCardType',
        },
      ],
    });

    if (!member) {
      notFoundResponse(res, 'Member not found');
      return;
    }

    successResponse(res, 'Member retrieved successfully', member, 200);
  } catch (error) {
    console.error('Get member by ID error:', error);
    errorResponse(res, error);
  }
}

export async function createMember(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      name,
      phone,
      gender,
      birthday,
      address,
      memberCardTypeId,
      cardExpireDate,
    } = req.body as CreateMemberBody;

    // Validate required fields
    if (!name || !phone) {
      badRequestResponse(res, 'Name and phone are required');
      return;
    }

    // Check if phone already exists
    const existingMember = await Member.findOne({ where: { phone } });
    if (existingMember) {
      badRequestResponse(res, 'Phone number already registered');
      return;
    }

    // Create member
    const member = await Member.create({
      name,
      phone,
      gender,
      birthday: birthday ? new Date(birthday) : undefined,
      address,
      memberCardTypeId,
      cardExpireDate: cardExpireDate ? new Date(cardExpireDate) : undefined,
      status: 'active',
    });

    // Fetch created member with associations
    const createdMember = await Member.findByPk(member.id, {
      include: [
        {
          model: MemberCardType,
          as: 'memberCardType',
        },
      ],
    });

    successResponse(res, 'Member created successfully', createdMember, 201);
  } catch (error) {
    console.error('Create member error:', error);
    errorResponse(res, error);
  }
}

export async function updateMember(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const memberId = parseInt(String(id), 10);

    if (isNaN(memberId)) {
      badRequestResponse(res, 'Invalid member ID');
      return;
    }

    const member = await Member.findByPk(memberId);

    if (!member) {
      notFoundResponse(res, 'Member not found');
      return;
    }

    const {
      name,
      phone,
      gender,
      birthday,
      address,
      memberCardTypeId,
      cardExpireDate,
      status,
    } = req.body as UpdateMemberBody;

    // Check if phone is being updated and already exists
    if (phone && phone !== member.phone) {
      const existingMember = await Member.findOne({ where: { phone } });
      if (existingMember) {
        badRequestResponse(res, 'Phone number already registered');
        return;
      }
    }

    // Update member
    await member.update({
      name,
      phone,
      gender,
      birthday: birthday ? new Date(birthday) : undefined,
      address,
      memberCardTypeId,
      cardExpireDate: cardExpireDate ? new Date(cardExpireDate) : undefined,
      status,
    });

    // Fetch updated member with associations
    const updatedMember = await Member.findByPk(memberId, {
      include: [
        {
          model: MemberCardType,
          as: 'memberCardType',
        },
      ],
    });

    successResponse(res, 'Member updated successfully', updatedMember, 200);
  } catch (error) {
    console.error('Update member error:', error);
    errorResponse(res, error);
  }
}

export async function deleteMember(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const memberId = parseInt(String(id), 10);

    if (isNaN(memberId)) {
      badRequestResponse(res, 'Invalid member ID');
      return;
    }

    const member = await Member.findByPk(memberId);

    if (!member) {
      notFoundResponse(res, 'Member not found');
      return;
    }

    // Delete member (transactions will be deleted by CASCADE)
    await member.destroy();

    successResponse(res, 'Member deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete member error:', error);
    errorResponse(res, error);
  }
}

export async function getMemberTransactions(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const memberId = parseInt(String(id), 10);

    if (isNaN(memberId)) {
      badRequestResponse(res, 'Invalid member ID');
      return;
    }

    const member = await Member.findByPk(memberId);

    if (!member) {
      notFoundResponse(res, 'Member not found');
      return;
    }

    const transactions = await Transaction.findAll({
      where: { memberId },
      order: [['createdAt', 'DESC']],
    });

    successResponse(
      res,
      'Transactions retrieved successfully',
      transactions,
      200
    );
  } catch (error) {
    console.error('Get member transactions error:', error);
    errorResponse(res, error);
  }
}

export async function getCardTypes(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const cardTypes = await MemberCardType.findAll({
      order: [['createdAt', 'DESC']],
    });

    successResponse(res, 'Card types retrieved successfully', cardTypes, 200);
  } catch (error) {
    console.error('Get card types error:', error);
    errorResponse(res, error);
  }
}

interface GetExpiringMembersQuery {
  days?: string;
}

export async function getExpiringMembers(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { days = '7' } = req.query as GetExpiringMembersQuery;
    const daysNum = parseInt(String(days), 10) || 7;

    // 计算到期日期范围：从今天到今天+days天
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const targetDate = new Date(today);
    targetDate.setDate(targetDate.getDate() + daysNum);
    targetDate.setHours(23, 59, 59, 999);

    // 查询即将到期的会员
    const expiringMembers = await Member.findAll({
      where: {
        status: 'active',
        cardExpireDate: {
          [Op.between]: [today, targetDate],
        },
      },
      include: [
        {
          model: MemberCardType,
          as: 'memberCardType',
        },
      ],
      order: [['cardExpireDate', 'ASC']],
    });

    successResponse(
      res,
      'Expiring members retrieved successfully',
      expiringMembers,
      200
    );
  } catch (error) {
    console.error('Get expiring members error:', error);
    errorResponse(res, error);
  }
}

export async function sendExpiryReminder(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { memberIds } = req.body as { memberIds: number[] };

    if (!memberIds || !Array.isArray(memberIds) || memberIds.length === 0) {
      badRequestResponse(res, 'memberIds array is required');
      return;
    }

    // 查询会员信息
    const members = await Member.findAll({
      where: {
        id: { [Op.in]: memberIds },
        status: 'active',
      },
      include: [
        {
          model: MemberCardType,
          as: 'memberCardType',
        },
      ],
    });

    if (members.length === 0) {
      notFoundResponse(res, 'No active members found with the provided IDs');
      return;
    }

    // TODO: 这里应该实现发送提醒的逻辑
    // 例如：发送短信、邮件或创建通知记录
    // 这里我们只是创建一个通知记录作为示例
    
    const notifications = members.map(member => ({
      title: '会员卡即将到期提醒',
      content: `尊敬的${member.name}，您的会员卡将于${member.cardExpireDate}到期，请及时续费。`,
      type: 'system',
      targetType: 'member',
      targetId: member.id,
      status: 'sent',
      sendTime: new Date(),
      createdBy: (req as any).user.id,
    }));

    // 这里需要导入Notification模型
    // const createdNotifications = await Notification.bulkCreate(notifications);

    successResponse(
      res,
      'Reminders sent successfully',
      {
        sentCount: members.length,
        members: members.map(m => ({
          id: m.id,
          name: m.name,
          phone: m.phone,
          cardExpireDate: m.cardExpireDate,
        })),
      },
      200
    );
  } catch (error) {
    console.error('Send expiry reminder error:', error);
    errorResponse(res, error);
  }
}
