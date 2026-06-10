import { Request, Response } from 'express';
import { QueryTypes, Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import { Member, Checkin, Course, IncomeRecord } from '../models/index.js';
import {
  successResponse,
  errorResponse,
} from '../utils/response.js';

interface DashboardStatsQuery {
  startDate?: string;
  endDate?: string;
}

interface ReportQuery {
  startDate?: string;
  endDate?: string;
  groupBy?: 'day' | 'month';
}

/**
 * Get dashboard statistics
 * Returns: total members, today's checkins, this month's income, active courses
 */
export async function getDashboardStats(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    // Get total active members count
    const totalMembers = await Member.count({
      where: { status: 'active' },
    });

    // Get today's checkins count
    const todayCheckins = await Checkin.count({
      where: {
        checkinTime: {
          [Op.gte]: todayStart,
          [Op.lt]: new Date(todayStart.getTime() + 86400000),
        },
      },
    });

    // Get this month's income sum
    const monthIncomeResult = await IncomeRecord.findOne({
      where: {
        createdAt: {
          [Op.gte]: thisMonthStart,
          [Op.lt]: nextMonthStart,
        },
      },
      attributes: [
        [sequelize.fn('SUM', sequelize.col('amount')), 'totalIncome'],
      ],
      raw: true,
    });

    const monthIncome = parseFloat((monthIncomeResult as any)?.totalIncome || '0');

    // Get active courses count (scheduled or ongoing)
    const activeCourses = await Course.count({
      where: {
        status: {
          [Op.in]: ['scheduled', 'ongoing'],
        },
      },
    });

    successResponse(res, 'Dashboard stats retrieved successfully', {
      totalMembers,
      todayCheckins,
      monthIncome,
      activeCourses,
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    errorResponse(res, error);
  }
}

/**
 * Get member growth report
 * Grouped by day or month
 */
export async function getMemberGrowthReport(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query as ReportQuery;

    const dateFormat = groupBy === 'month' ? '%Y-%m' : '%Y-%m-%d';

    // Build WHERE clause with parameterized query
    const whereParts: string[] = [];
    const replacements: any[] = [];

    if (startDate) {
      whereParts.push('created_at >= ?');
      replacements.push(startDate);
    }
    if (endDate) {
      whereParts.push('created_at <= ?');
      replacements.push(`${endDate} 23:59:59`);
    }

    const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';

    const query = `
      SELECT
        DATE_FORMAT(created_at, '${dateFormat}') as date_label,
        COUNT(*) as count
      FROM gym_members
      ${whereClause}
      GROUP BY DATE_FORMAT(created_at, '${dateFormat}')
      ORDER BY date_label ASC
    `;

    const results = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const labels = (results as any[]).map((row: any) => row.date_label);
    const data = (results as any[]).map((row: any) => parseInt(row.count, 10));

    successResponse(res, 'Member growth report retrieved successfully', {
      labels,
      data,
      groupBy,
    });
  } catch (error) {
    console.error('Get member growth report error:', error);
    errorResponse(res, error);
  }
}

/**
 * Get income statistics report
 * Grouped by day or month
 */
export async function getIncomeReport(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query as ReportQuery;

    const dateFormat = groupBy === 'month' ? '%Y-%m' : '%Y-%m-%d';

    // Build WHERE clause with parameterized query
    const whereParts: string[] = [];
    const replacements: any[] = [];

    if (startDate) {
      whereParts.push('created_at >= ?');
      replacements.push(startDate);
    }
    if (endDate) {
      whereParts.push('created_at <= ?');
      replacements.push(`${endDate} 23:59:59`);
    }

    const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';

    const query = `
      SELECT
        DATE_FORMAT(created_at, '${dateFormat}') as date_label,
        SUM(amount) as total
      FROM income_records
      ${whereClause}
      GROUP BY DATE_FORMAT(created_at, '${dateFormat}')
      ORDER BY date_label ASC
    `;

    const results = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const labels = (results as any[]).map((row: any) => row.date_label);
    const data = (results as any[]).map((row: any) => parseFloat(row.total));

    successResponse(res, 'Income report retrieved successfully', {
      labels,
      data,
      groupBy,
    });
  } catch (error) {
    console.error('Get income report error:', error);
    errorResponse(res, error);
  }
}

/**
 * Get course popularity report
 * Returns course types with most bookings
 */
export async function getCoursePopularityReport(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { startDate, endDate } = req.query as ReportQuery;

    // Build WHERE clause with parameterized query
    const whereParts: string[] = [];
    const replacements: any[] = [];

    if (startDate) {
      whereParts.push('c.start_time >= ?');
      replacements.push(startDate);
    }
    if (endDate) {
      whereParts.push('c.start_time <= ?');
      replacements.push(`${endDate} 23:59:59`);
    }

    const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';

    const query = `
      SELECT
        ct.name as course_type_name,
        COUNT(cb.id) as booking_count
      FROM course_bookings cb
      JOIN courses c ON cb.course_id = c.id
      JOIN course_types ct ON c.course_type_id = ct.id
      ${whereClause}
      GROUP BY ct.id, ct.name
      ORDER BY booking_count DESC
      LIMIT 10
    `;

    const results = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const labels = (results as any[]).map((row: any) => row.course_type_name);
    const data = (results as any[]).map((row: any) => parseInt(row.booking_count, 10));

    successResponse(res, 'Course popularity report retrieved successfully', {
      labels,
      data,
    });
  } catch (error) {
    console.error('Get course popularity report error:', error);
    errorResponse(res, error);
  }
}

/**
 * Get checkin report
 * Grouped by day
 */
export async function getCheckinReport(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query as ReportQuery;

    const dateFormat = groupBy === 'month' ? '%Y-%m' : '%Y-%m-%d';

    // Build WHERE clause with parameterized query
    const whereParts: string[] = [];
    const replacements: any[] = [];

    if (startDate) {
      whereParts.push('checkin_time >= ?');
      replacements.push(startDate);
    }
    if (endDate) {
      whereParts.push('checkin_time <= ?');
      replacements.push(`${endDate} 23:59:59`);
    }

    const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';

    const query = `
      SELECT
        DATE_FORMAT(checkin_time, '${dateFormat}') as date_label,
        COUNT(*) as count
      FROM checkins
      ${whereClause}
      GROUP BY DATE_FORMAT(checkin_time, '${dateFormat}')
      ORDER BY date_label ASC
    `;

    const results = await sequelize.query(query, {
      replacements,
      type: QueryTypes.SELECT,
    });

    const labels = (results as any[]).map((row: any) => row.date_label);
    const data = (results as any[]).map((row: any) => parseInt(row.count, 10));

    successResponse(res, 'Checkin report retrieved successfully', {
      labels,
      data,
      groupBy,
    });
  } catch (error) {
    console.error('Get checkin report error:', error);
    errorResponse(res, error);
  }
}
