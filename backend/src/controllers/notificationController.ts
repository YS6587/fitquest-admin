import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Notification, User } from '../models/index.js';
import { sequelize } from '../config/database.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetNotificationsQuery {
  page?: string;
  pageSize?: string;
  search?: string;
  type?: string;
  status?: string;
  targetType?: string;
}

interface CreateNotificationBody {
  title: string;
  content: string;
  type: 'system' | 'marketing' | 'reminder' | 'alert';
  targetType: 'all' | 'member' | 'staff' | 'role';
  targetId?: number;
  sendTime?: string;
  status?: 'draft' | 'scheduled' | 'sent' | 'cancelled';
}

interface UpdateNotificationBody {
  title?: string;
  content?: string;
  type?: 'system' | 'marketing' | 'reminder' | 'alert';
  targetType?: 'all' | 'member' | 'staff' | 'role';
  targetId?: number;
  sendTime?: string;
  status?: 'draft' | 'scheduled' | 'sent' | 'cancelled';
}

// 获取消息通知列表
export async function getNotifications(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      search,
      type,
      status,
      targetType,
    } = req.query as GetNotificationsQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    // 构建查询条件
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { content: { [Op.like]: `%${search}%` } },
      ];
    }

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    if (targetType) {
      where.targetType = targetType;
    }

    // 构建 WHERE 子句
    const whereParts: string[] = [];
    if (type) whereParts.push(`type = '${type}'`);
    if (status) whereParts.push(`status = '${status}'`);
    if (targetType) whereParts.push(`target_type = '${targetType}'`);
    if (search) whereParts.push(`(title LIKE '%${search}%' OR content LIKE '%${search}%')`);
    const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';

    // 计数
    const countRows = await sequelize.query(
      `SELECT COUNT(*) as count FROM notifications ${whereClause}`,
      { type: 'SELECT' as any }
    ) as any[];
    const total = countRows[0]?.count || 0;

    // 列表
    const rows = await sequelize.query(
      `SELECT id, title, content, type, target_type, target_id,
        sender_id, send_time, status, created_at, updated_at
      FROM notifications ${whereClause}
      ORDER BY created_at DESC
      LIMIT ${pageSizeNum} OFFSET ${offset}`,
      { type: 'SELECT' as any }
    ) as any[];

    const items = (rows || []).map((n: any) => ({
      id: n.id,
      title: n.title,
      content: n.content,
      type: n.type,
      targetType: n.target_type,
      targetId: n.target_id,
      senderId: n.sender_id,
      sendTime: n.send_time,
      status: n.status,
      createdAt: n.created_at,
      updatedAt: n.updated_at,
    }));

    successResponse(
      res,
      'Notifications retrieved successfully',
      {
        items,
        total,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get notifications error:', error);
    errorResponse(res, error);
  }
}

// 获取单个消息通知
export async function getNotificationById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const notificationId = parseInt(String(id), 10);

    if (isNaN(notificationId)) {
      badRequestResponse(res, 'Invalid notification ID');
      return;
    }

    const notiRows = await sequelize.query(
      `SELECT id, title, content, type, target_type, target_id,
        sender_id, send_time, status, created_at, updated_at
      FROM notifications WHERE id = ?`,
      { replacements: [notificationId], type: 'SELECT' as any }
    ) as any[];

    if (!notiRows || notiRows.length === 0) {
      notFoundResponse(res, 'Notification not found');
      return;
    }

    const n = notiRows[0];
    const notification = {
      id: n.id,
      title: n.title,
      content: n.content,
      type: n.type,
      targetType: n.target_type,
      targetId: n.target_id,
      senderId: n.sender_id,
      sendTime: n.send_time,
      status: n.status,
      createdAt: n.created_at,
      updatedAt: n.updated_at,
    };

    successResponse(res, 'Notification retrieved successfully', notification, 200);
  } catch (error) {
    console.error('Get notification by ID error:', error);
    errorResponse(res, error);
  }
}

// 创建消息通知
export async function createNotification(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      title,
      content,
      type,
      targetType,
      targetId,
      sendTime,
      status = 'draft',
    } = req.body as CreateNotificationBody;

    // 验证必填字段
    if (!title || !content || !type || !targetType) {
      badRequestResponse(res, 'Title, content, type and targetType are required');
      return;
    }

    // 验证目标类型和目标ID的逻辑
    if (targetType !== 'all' && !targetId) {
      badRequestResponse(res, 'Target ID is required when target type is not "all"');
      return;
    }

    // 获取当前用户ID（发送者）
    const senderId = (req as any).user?.id;
    if (!senderId) {
      badRequestResponse(res, 'Sender ID is required');
      return;
    }

    // 创建消息通知
    const notification = await Notification.create({
      title,
      content,
      type,
      targetType,
      targetId,
      senderId,
      sendTime: sendTime ? new Date(sendTime) : new Date(),
      status,
    });

    // 返回创建的通知
    const createdNotification = {
      id: notification.id,
      title,
      content,
      type,
      targetType,
      targetId,
      senderId,
      sendTime: sendTime || new Date(),
      status,
    };

    successResponse(res, 'Notification created successfully', createdNotification, 201);
  } catch (error) {
    console.error('Create notification error:', error);
    errorResponse(res, error);
  }
}

// 更新消息通知
export async function updateNotification(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const notificationId = parseInt(String(id), 10);

    if (isNaN(notificationId)) {
      badRequestResponse(res, 'Invalid notification ID');
      return;
    }

    const notification = await Notification.findByPk(notificationId);

    if (!notification) {
      notFoundResponse(res, 'Notification not found');
      return;
    }

    const {
      title,
      content,
      type,
      targetType,
      targetId,
      sendTime,
      status,
    } = req.body as UpdateNotificationBody;

    // 验证目标类型和目标ID的逻辑
    if (targetType && targetType !== 'all' && !targetId) {
      badRequestResponse(res, 'Target ID is required when target type is not "all"');
      return;
    }

    // 更新消息通知
    await notification.update({
      title,
      content,
      type,
      targetType,
      targetId,
      sendTime: sendTime ? new Date(sendTime) : undefined,
      status,
    });

    // 获取更新的通知
    const updated = await Notification.findByPk(notificationId);

    successResponse(res, 'Notification updated successfully', updated, 200);
  } catch (error) {
    console.error('Update notification error:', error);
    errorResponse(res, error);
  }
}

// 删除消息通知
export async function deleteNotification(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const notificationId = parseInt(String(id), 10);

    if (isNaN(notificationId)) {
      badRequestResponse(res, 'Invalid notification ID');
      return;
    }

    const notification = await Notification.findByPk(notificationId);

    if (!notification) {
      notFoundResponse(res, 'Notification not found');
      return;
    }

    // 删除消息通知
    await notification.destroy();

    successResponse(res, 'Notification deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete notification error:', error);
    errorResponse(res, error);
  }
}

// 发送消息通知
export async function sendNotification(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const notificationId = parseInt(String(id), 10);

    if (isNaN(notificationId)) {
      badRequestResponse(res, 'Invalid notification ID');
      return;
    }

    const notification = await Notification.findByPk(notificationId);

    if (!notification) {
      notFoundResponse(res, 'Notification not found');
      return;
    }

    // 检查通知状态
    if (notification.status === 'sent') {
      badRequestResponse(res, 'Notification already sent');
      return;
    }

    // 更新通知状态为已发送
    await notification.update({
      status: 'sent',
      sendTime: new Date(),
    });

    // TODO: 实际发送逻辑（推送、短信、邮件等）应该在这里实现
    // 这取决于具体的业务需求和技术栈

    successResponse(res, 'Notification sent successfully', notification, 200);
  } catch (error) {
    console.error('Send notification error:', error);
    errorResponse(res, error);
  }
}

// 获取未读消息数量
export async function getUnreadNotificationCount(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      badRequestResponse(res, 'User ID is required');
      return;
    }

    // 这里需要根据实际的业务逻辑来计算未读消息数量
    // 这取决于消息是如何分配给用户的
    // 暂时返回0
    const unreadCount = 0;

    successResponse(res, 'Unread notification count retrieved successfully', { count: unreadCount }, 200);
  } catch (error) {
    console.error('Get unread notification count error:', error);
    errorResponse(res, error);
  }
}
