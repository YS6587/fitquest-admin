import { Request, Response } from 'express';
import { Op, Sequelize, col, fn } from 'sequelize';
import * as ExcelJS from 'exceljs';
import { Checkin, Member } from '../models/index.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetCheckinsQuery {
  page?: string;
  pageSize?: string;
  search?: string;
  memberId?: string;
  checkinType?: string;
  startDate?: string;
  endDate?: string;
}

interface CreateCheckinBody {
  memberId: number;
  checkinTime?: string;
  checkinType?: 'face' | 'qrcode' | 'manual';
  notes?: string;
}

interface GetCheckinStatsQuery {
  startDate?: string;
  endDate?: string;
}

export async function getCheckins(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      search,
      memberId,
      checkinType,
      startDate,
      endDate,
    } = req.query as GetCheckinsQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    // Build where clause
    const where: any = {};

    if (memberId) {
      where.memberId = parseInt(String(memberId), 10);
    }

    if (checkinType) {
      where.checkinType = checkinType;
    }

    if (startDate && endDate) {
      where.checkinTime = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    } else if (startDate) {
      where.checkinTime = {
        [Op.gte]: new Date(startDate),
      };
    } else if (endDate) {
      where.checkinTime = {
        [Op.lte]: new Date(endDate),
      };
    }

    // Build include for search
    const include: any = [
      {
        model: Member,
        as: 'member',
        attributes: ['id', 'name', 'phone'],
      },
    ];

    if (search) {
      include[0].where = {
        [Op.or]: [
          { name: { [Op.like]: `%${search}%` } },
          { phone: { [Op.like]: `%${search}%` } },
        ],
      };
    }

    // Query with pagination
    const { count, rows } = await Checkin.findAndCountAll({
      where,
      include,
      order: [['checkinTime', 'DESC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Checkins retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get checkins error:', error);
    errorResponse(res, error);
  }
}

export async function getCheckinById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const checkinId = parseInt(String(id), 10);

    if (isNaN(checkinId)) {
      badRequestResponse(res, 'Invalid checkin ID');
      return;
    }

    const checkin = await Checkin.findByPk(checkinId, {
      include: [
        {
          model: Member,
          as: 'member',
        },
      ],
    });

    if (!checkin) {
      notFoundResponse(res, 'Checkin not found');
      return;
    }

    successResponse(res, 'Checkin retrieved successfully', checkin, 200);
  } catch (error) {
    console.error('Get checkin by ID error:', error);
    errorResponse(res, error);
  }
}

export async function createCheckin(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      memberId,
      checkinTime,
      checkinType = 'manual',
      notes,
    } = req.body as CreateCheckinBody;

    // Validate required fields
    if (!memberId) {
      badRequestResponse(res, 'Member ID is required');
      return;
    }

    // Check if member exists
    const member = await Member.findByPk(memberId);
    if (!member) {
      badRequestResponse(res, 'Member not found');
      return;
    }

    // Create checkin
    const checkin = await Checkin.create({
      memberId,
      checkinTime: checkinTime ? new Date(checkinTime) : new Date(),
      checkinType,
      notes,
    });

    // Fetch created checkin with associations
    const createdCheckin = await Checkin.findByPk(checkin.id, {
      include: [
        {
          model: Member,
          as: 'member',
        },
      ],
    });

    successResponse(res, 'Checkin created successfully', createdCheckin, 201);
  } catch (error) {
    console.error('Create checkin error:', error);
    errorResponse(res, error);
  }
}

export async function deleteCheckin(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const checkinId = parseInt(String(id), 10);

    if (isNaN(checkinId)) {
      badRequestResponse(res, 'Invalid checkin ID');
      return;
    }

    const checkin = await Checkin.findByPk(checkinId);

    if (!checkin) {
      notFoundResponse(res, 'Checkin not found');
      return;
    }

    // Delete checkin
    await checkin.destroy();

    successResponse(res, 'Checkin deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete checkin error:', error);
    errorResponse(res, error);
  }
}

export async function getCheckinStats(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { startDate, endDate } = req.query as GetCheckinStatsQuery;

    // Build where clause for date range
    const where: any = {};

    if (startDate && endDate) {
      where.checkinTime = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    } else if (startDate) {
      where.checkinTime = {
        [Op.gte]: new Date(startDate),
      };
    } else if (endDate) {
      where.checkinTime = {
        [Op.lte]: new Date(endDate),
      };
    }

    // Get total checkins
    const totalCheckins = await Checkin.count({ where });

    // Get today's checkins
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayCheckins = await Checkin.count({
      where: {
        checkinTime: {
          [Op.gte]: today,
          [Op.lt]: tomorrow,
        },
      },
    });

    // Get this week's checkins
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    const weekCheckins = await Checkin.count({
      where: {
        checkinTime: {
          [Op.gte]: weekStart,
          [Op.lt]: weekEnd,
        },
      },
    });

    // Get this month's checkins
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 1);

    const monthCheckins = await Checkin.count({
      where: {
        checkinTime: {
          [Op.gte]: monthStart,
          [Op.lt]: monthEnd,
        },
      },
    });

    // Get checkins by type
    const checkinsByType = await Checkin.findAll({
      where,
      attributes: [
        'checkinType',
        [fn('COUNT', col('id')), 'count'],
      ],
      group: ['checkinType'],
      raw: true,
    });

    // Get checkins by date (for chart)
    const checkinsByDate = await Checkin.findAll({
      where,
      attributes: [
        [fn('DATE', col('checkin_time')), 'date'],
        [fn('COUNT', col('id')), 'count'],
      ],
      group: [fn('DATE', col('checkin_time'))],
      order: [[fn('DATE', col('checkin_time')), 'ASC']],
      raw: true,
    });

    successResponse(
      res,
      'Checkin stats retrieved successfully',
      {
        totalCheckins,
        todayCheckins,
        weekCheckins,
        monthCheckins,
        checkinsByType,
        checkinsByDate,
      },
      200
    );
  } catch (error) {
    console.error('Get checkin stats error:', error);
    errorResponse(res, error);
  }
}

export async function exportCheckins(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { startDate, endDate } = req.query as GetCheckinStatsQuery;

    // Build where clause for date range
    const where: any = {};

    if (startDate && endDate) {
      where.checkinTime = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    } else if (startDate) {
      where.checkinTime = {
        [Op.gte]: new Date(startDate),
      };
    } else if (endDate) {
      where.checkinTime = {
        [Op.lte]: new Date(endDate),
      };
    }

    // Query all checkins (no pagination for export)
    const checkins = await Checkin.findAll({
      where,
      include: [
        {
          model: Member,
          as: 'member',
          attributes: ['id', 'name', 'phone'],
        },
      ],
      order: [['checkinTime', 'DESC']],
    });

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Checkins');

    // Add headers
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Member ID', key: 'memberId', width: 15 },
      { header: 'Member Name', key: 'memberName', width: 20 },
      { header: 'Member Phone', key: 'memberPhone', width: 20 },
      { header: 'Checkin Time', key: 'checkinTime', width: 25 },
      { header: 'Checkin Type', key: 'checkinType', width: 15 },
      { header: 'Notes', key: 'notes', width: 30 },
      { header: 'Created At', key: 'createdAt', width: 25 },
    ];

    // Add data
    checkins.forEach((checkin) => {
      worksheet.addRow({
        id: checkin.id,
        memberId: checkin.memberId,
        memberName: (checkin as any).member?.name || '',
        memberPhone: (checkin as any).member?.phone || '',
        checkinTime: checkin.checkinTime,
        checkinType: checkin.checkinType,
        notes: checkin.notes || '',
        createdAt: checkin.createdAt,
      });
    });

    // Set response headers
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=checkins.xlsx'
    );

    // Write to response
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export checkins error:', error);
    errorResponse(res, error);
  }
}
