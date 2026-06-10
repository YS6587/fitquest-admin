import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Staff, StaffSchedule, User } from '../models/index.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetStaffQuery {
  page?: string;
  pageSize?: string;
  position?: string;
  status?: string;
  keyword?: string;
}

interface CreateStaffBody {
  name: string;
  phone?: string;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
  position: string;
  hireDate: string;
  status?: 'active' | 'resigned';
  userId?: number;
}

interface UpdateStaffBody {
  name?: string;
  phone?: string;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
  position?: string;
  hireDate?: string;
  status?: 'active' | 'resigned';
  userId?: number;
}

interface CreateStaffScheduleBody {
  workDate: string;
  startTime: string;
  endTime: string;
  status?: 'scheduled' | 'completed' | 'cancelled';
}

interface UpdateStaffScheduleBody {
  workDate?: string;
  startTime?: string;
  endTime?: string;
  status?: 'scheduled' | 'completed' | 'cancelled';
}

export async function getStaffList(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      position,
      status,
      keyword,
    } = req.query as GetStaffQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    const where: any = {};

    if (position) {
      where.position = position;
    }

    if (status) {
      where.status = status;
    }

    if (keyword) {
      where[Op.or] = [
        { name: { [Op.like]: `%${keyword}%` } },
        { phone: { [Op.like]: `%${keyword}%` } },
      ];
    }

    const { count, rows } = await Staff.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username'],
        },
      ],
      order: [['id', 'ASC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Staff list retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get staff list error:', error);
    errorResponse(res, error);
  }
}

export async function getStaffById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const staffId = parseInt(String(id), 10);

    if (isNaN(staffId)) {
      badRequestResponse(res, 'Invalid staff ID');
      return;
    }

    const staff = await Staff.findByPk(staffId, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username'],
        },
        {
          model: StaffSchedule,
          as: 'schedules',
          order: [['workDate', 'DESC']],
        },
      ],
    });

    if (!staff) {
      notFoundResponse(res, 'Staff not found');
      return;
    }

    successResponse(res, 'Staff retrieved successfully', staff, 200);
  } catch (error) {
    console.error('Get staff by ID error:', error);
    errorResponse(res, error);
  }
}

export async function createStaff(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      name,
      phone,
      gender,
      birthday,
      position,
      hireDate,
      status = 'active',
      userId,
    } = req.body as CreateStaffBody;

    if (!name || !position || !hireDate) {
      badRequestResponse(res, 'name, position, and hireDate are required');
      return;
    }

    const staff = await Staff.create({
      name,
      phone,
      gender,
      birthday: birthday ? new Date(birthday) : undefined,
      position,
      hireDate: new Date(hireDate),
      status,
      userId,
    });

    const createdStaff = await Staff.findByPk(staff.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username'],
        },
      ],
    });

    successResponse(res, 'Staff created successfully', createdStaff, 201);
  } catch (error) {
    console.error('Create staff error:', error);
    errorResponse(res, error);
  }
}

export async function updateStaff(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const staffId = parseInt(String(id), 10);

    if (isNaN(staffId)) {
      badRequestResponse(res, 'Invalid staff ID');
      return;
    }

    const staff = await Staff.findByPk(staffId);

    if (!staff) {
      notFoundResponse(res, 'Staff not found');
      return;
    }

    const {
      name,
      phone,
      gender,
      birthday,
      position,
      hireDate,
      status,
      userId,
    } = req.body as UpdateStaffBody;

    await staff.update({
      name,
      phone,
      gender,
      birthday: birthday ? new Date(birthday) : undefined,
      position,
      hireDate: hireDate ? new Date(hireDate) : undefined,
      status,
      userId,
    });

    const updatedStaff = await Staff.findByPk(staffId, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username'],
        },
      ],
    });

    successResponse(res, 'Staff updated successfully', updatedStaff, 200);
  } catch (error) {
    console.error('Update staff error:', error);
    errorResponse(res, error);
  }
}

export async function deleteStaff(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const staffId = parseInt(String(id), 10);

    if (isNaN(staffId)) {
      badRequestResponse(res, 'Invalid staff ID');
      return;
    }

    const staff = await Staff.findByPk(staffId);

    if (!staff) {
      notFoundResponse(res, 'Staff not found');
      return;
    }

    await staff.destroy();

    successResponse(res, 'Staff deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete staff error:', error);
    errorResponse(res, error);
  }
}

export async function getStaffSchedules(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const staffId = parseInt(String(id), 10);

    if (isNaN(staffId)) {
      badRequestResponse(res, 'Invalid staff ID');
      return;
    }

    const staff = await Staff.findByPk(staffId);

    if (!staff) {
      notFoundResponse(res, 'Staff not found');
      return;
    }

    const schedules = await StaffSchedule.findAll({
      where: { staffId },
      order: [['workDate', 'DESC']],
    });

    successResponse(res, 'Staff schedules retrieved successfully', schedules, 200);
  } catch (error) {
    console.error('Get staff schedules error:', error);
    errorResponse(res, error);
  }
}

export async function createStaffSchedule(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const staffId = parseInt(String(id), 10);

    if (isNaN(staffId)) {
      badRequestResponse(res, 'Invalid staff ID');
      return;
    }

    const staff = await Staff.findByPk(staffId);

    if (!staff) {
      notFoundResponse(res, 'Staff not found');
      return;
    }

    const {
      workDate,
      startTime,
      endTime,
      status = 'scheduled',
    } = req.body as CreateStaffScheduleBody;

    if (!workDate || !startTime || !endTime) {
      badRequestResponse(res, 'workDate, startTime, and endTime are required');
      return;
    }

    // Check if schedule already exists for this staff on this date
    const existingSchedule = await StaffSchedule.findOne({
      where: {
        staffId,
        workDate: new Date(workDate),
      },
    });

    if (existingSchedule) {
      badRequestResponse(res, 'Schedule already exists for this staff on this date');
      return;
    }

    const schedule = await StaffSchedule.create({
      staffId,
      workDate: new Date(workDate),
      startTime,
      endTime,
      status,
    });

    const createdSchedule = await StaffSchedule.findByPk(schedule.id, {
      include: [
        {
          model: Staff,
          as: 'staff',
        },
      ],
    });

    successResponse(res, 'Staff schedule created successfully', createdSchedule, 201);
  } catch (error) {
    console.error('Create staff schedule error:', error);
    errorResponse(res, error);
  }
}

export async function updateStaffSchedule(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { scheduleId } = req.params;
    const scheduleIdNum = parseInt(String(scheduleId), 10);

    if (isNaN(scheduleIdNum)) {
      badRequestResponse(res, 'Invalid schedule ID');
      return;
    }

    const schedule = await StaffSchedule.findByPk(scheduleIdNum);

    if (!schedule) {
      notFoundResponse(res, 'Schedule not found');
      return;
    }

    const {
      workDate,
      startTime,
      endTime,
      status,
    } = req.body as UpdateStaffScheduleBody;

    await schedule.update({
      workDate: workDate ? new Date(workDate) : undefined,
      startTime,
      endTime,
      status,
    });

    const updatedSchedule = await StaffSchedule.findByPk(scheduleIdNum, {
      include: [
        {
          model: Staff,
          as: 'staff',
        },
      ],
    });

    successResponse(res, 'Staff schedule updated successfully', updatedSchedule, 200);
  } catch (error) {
    console.error('Update staff schedule error:', error);
    errorResponse(res, error);
  }
}

export async function deleteStaffSchedule(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { scheduleId } = req.params;
    const scheduleIdNum = parseInt(String(scheduleId), 10);

    if (isNaN(scheduleIdNum)) {
      badRequestResponse(res, 'Invalid schedule ID');
      return;
    }

    const schedule = await StaffSchedule.findByPk(scheduleIdNum);

    if (!schedule) {
      notFoundResponse(res, 'Schedule not found');
      return;
    }

    await schedule.destroy();

    successResponse(res, 'Staff schedule deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete staff schedule error:', error);
    errorResponse(res, error);
  }
}

interface CopyLastWeekScheduleBody {
  targetDate?: string; // Optional target date, defaults to current week
}

export async function copyLastWeekSchedule(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const staffId = parseInt(String(id), 10);

    if (isNaN(staffId)) {
      badRequestResponse(res, 'Invalid staff ID');
      return;
    }

    const staff = await Staff.findByPk(staffId);

    if (!staff) {
      notFoundResponse(res, 'Staff not found');
      return;
    }

    const { targetDate } = req.body as CopyLastWeekScheduleBody;

    // Calculate date ranges
    const now = targetDate ? new Date(targetDate) : new Date();
    const currentDayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const diffToMonday = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek; // Adjust to get Monday

    // Current week Monday
    const currentWeekMonday = new Date(now);
    currentWeekMonday.setDate(now.getDate() + diffToMonday);
    currentWeekMonday.setHours(0, 0, 0, 0);

    // Last week Monday (7 days before current week Monday)
    const lastWeekMonday = new Date(currentWeekMonday);
    lastWeekMonday.setDate(currentWeekMonday.getDate() - 7);

    // Last week Sunday (6 days after last week Monday)
    const lastWeekSunday = new Date(lastWeekMonday);
    lastWeekSunday.setDate(lastWeekMonday.getDate() + 6);
    lastWeekSunday.setHours(23, 59, 59, 999);

    // Get last week's schedules for this staff
    const lastWeekSchedules = await StaffSchedule.findAll({
      where: {
        staffId,
        workDate: {
          [Op.gte]: lastWeekMonday,
          [Op.lte]: lastWeekSunday,
        },
      },
      order: [['workDate', 'ASC']],
    });

    if (lastWeekSchedules.length === 0) {
      badRequestResponse(res, 'No schedules found for last week');
      return;
    }

    // Copy schedules to current week (add 7 days to each workDate)
    const copiedSchedules = [];

    for (const schedule of lastWeekSchedules) {
      const newWorkDate = new Date(schedule.workDate);
      newWorkDate.setDate(newWorkDate.getDate() + 7);

      // Check if schedule already exists for this staff on the new date
      const existingSchedule = await StaffSchedule.findOne({
        where: {
          staffId,
          workDate: newWorkDate,
        },
      });

      if (!existingSchedule) {
        const newSchedule = await StaffSchedule.create({
          staffId,
          workDate: newWorkDate,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          status: 'scheduled',
        });

        copiedSchedules.push(newSchedule);
      }
    }

    successResponse(
      res,
      `Successfully copied ${copiedSchedules.length} schedules from last week`,
      copiedSchedules,
      200
    );
  } catch (error) {
    console.error('Copy last week schedule error:', error);
    errorResponse(res, error);
  }
}
