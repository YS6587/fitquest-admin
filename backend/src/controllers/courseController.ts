import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { CourseType, Course, CourseBooking, Member } from '../models/index.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetCourseTypesQuery {
  status?: string;
}

interface GetCoursesQuery {
  page?: string;
  pageSize?: string;
  courseTypeId?: string;
  coachId?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
}

interface CreateCourseBody {
  courseTypeId: number;
  coachId: number;
  startTime: string;
  endTime: string;
}

interface UpdateCourseBody {
  courseTypeId?: number;
  coachId?: number;
  startTime?: string;
  endTime?: string;
  status?: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
}

interface CheckinCourseBody {
  memberId: number;
}

export async function getCourseTypes(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { status } = req.query as GetCourseTypesQuery;

    const where: any = {};
    if (status) {
      where.status = status;
    }

    const courseTypes = await CourseType.findAll({
      where,
      order: [['id', 'ASC']],
    });

    successResponse(res, 'Course types retrieved successfully', courseTypes, 200);
  } catch (error) {
    console.error('Get course types error:', error);
    errorResponse(res, error);
  }
}

export async function getCourses(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      courseTypeId,
      coachId,
      startDate,
      endDate,
      status,
    } = req.query as GetCoursesQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    const where: any = {};

    if (courseTypeId) {
      where.courseTypeId = parseInt(String(courseTypeId), 10);
    }

    if (coachId) {
      where.coachId = parseInt(String(coachId), 10);
    }

    if (startDate && endDate) {
      where.startTime = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    } else if (startDate) {
      where.startTime = {
        [Op.gte]: new Date(startDate),
      };
    } else if (endDate) {
      where.startTime = {
        [Op.lte]: new Date(endDate),
      };
    }

    if (status) {
      where.status = status;
    }

    const { count, rows } = await Course.findAndCountAll({
      where,
      include: [
        {
          model: CourseType,
          as: 'courseType',
        },
        {
          model: CourseBooking,
          as: 'bookings',
          include: [
            {
              model: Member,
              as: 'member',
            },
          ],
        },
      ],
      order: [['startTime', 'ASC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Courses retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get courses error:', error);
    errorResponse(res, error);
  }
}

export async function getCourseById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const courseId = parseInt(String(id), 10);

    if (isNaN(courseId)) {
      badRequestResponse(res, 'Invalid course ID');
      return;
    }

    const course = await Course.findByPk(courseId, {
      include: [
        {
          model: CourseType,
          as: 'courseType',
        },
        {
          model: CourseBooking,
          as: 'bookings',
          include: [
            {
              model: Member,
              as: 'member',
            },
          ],
        },
      ],
    });

    if (!course) {
      notFoundResponse(res, 'Course not found');
      return;
    }

    successResponse(res, 'Course retrieved successfully', course, 200);
  } catch (error) {
    console.error('Get course by ID error:', error);
    errorResponse(res, error);
  }
}

export async function createCourse(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      courseTypeId,
      coachId,
      startTime,
      endTime,
    } = req.body as CreateCourseBody;

    if (!courseTypeId || !coachId || !startTime || !endTime) {
      badRequestResponse(res, 'courseTypeId, coachId, startTime, and endTime are required');
      return;
    }

    // 检查教练时间冲突
    const conflictingCourses = await Course.findAll({
      where: {
        coachId,
        status: ['scheduled', 'ongoing'],
        [Op.or]: [
          {
            startTime: {
              [Op.between]: [new Date(startTime), new Date(endTime)],
            },
          },
          {
            endTime: {
              [Op.between]: [new Date(startTime), new Date(endTime)],
            },
          },
          {
            [Op.and]: [
              { startTime: { [Op.lte]: new Date(startTime) } },
              { endTime: { [Op.gte]: new Date(endTime) } },
            ],
          },
        ],
      },
    });

    if (conflictingCourses.length > 0) {
      badRequestResponse(res, 'Coach has conflicting courses at this time');
      return;
    }

    // 检查教室冲突（这里假设每个课程都需要教室，需要Course模型中有classroomId字段）
    // 由于当前模型没有classroomId字段，这里先注释掉
    /*
    const conflictingClassrooms = await Course.findAll({
      where: {
        classroomId: classroomId, // 需要添加classroomId字段
        status: ['scheduled', 'ongoing'],
        [Op.or]: [
          {
            startTime: {
              [Op.between]: [new Date(startTime), new Date(endTime)],
            },
          },
          {
            endTime: {
              [Op.between]: [new Date(startTime), new Date(endTime)],
            },
          },
          {
            [Op.and]: [
              { startTime: { [Op.lte]: new Date(startTime) } },
              { endTime: { [Op.gte]: new Date(endTime) } },
            ],
          },
        ],
      },
    });

    if (conflictingClassrooms.length > 0) {
      badRequestResponse(res, 'Classroom is already booked at this time');
      return;
    }
    */

    const course = await Course.create({
      courseTypeId,
      coachId,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      currentParticipants: 0,
      status: 'scheduled',
    });

    const createdCourse = await Course.findByPk(course.id, {
      include: [
        {
          model: CourseType,
          as: 'courseType',
        },
      ],
    });

    successResponse(res, 'Course created successfully', createdCourse, 201);
  } catch (error) {
    console.error('Create course error:', error);
    errorResponse(res, error);
  }
}

export async function updateCourse(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const courseId = parseInt(String(id), 10);

    if (isNaN(courseId)) {
      badRequestResponse(res, 'Invalid course ID');
      return;
    }

    const course = await Course.findByPk(courseId);

    if (!course) {
      notFoundResponse(res, 'Course not found');
      return;
    }

    const {
      courseTypeId,
      coachId,
      startTime,
      endTime,
      status,
    } = req.body as UpdateCourseBody;

    // 检查教练时间冲突（排除当前课程）
    const newCoachId = coachId || course.coachId;
    const newStartTime = startTime ? new Date(startTime) : course.startTime;
    const newEndTime = endTime ? new Date(endTime) : course.endTime;

    const conflictingCourses = await Course.findAll({
      where: {
        id: { [Op.ne]: courseId }, // 排除当前课程
        coachId: newCoachId,
        status: ['scheduled', 'ongoing'],
        [Op.or]: [
          {
            startTime: {
              [Op.between]: [newStartTime, newEndTime],
            },
          },
          {
            endTime: {
              [Op.between]: [newStartTime, newEndTime],
            },
          },
          {
            [Op.and]: [
              { startTime: { [Op.lte]: newStartTime } },
              { endTime: { [Op.gte]: newEndTime } },
            ],
          },
        ],
      },
    });

    if (conflictingCourses.length > 0) {
      badRequestResponse(res, 'Coach has conflicting courses at this time');
      return;
    }

    await course.update({
      courseTypeId,
      coachId,
      startTime: startTime ? new Date(startTime) : undefined,
      endTime: endTime ? new Date(endTime) : undefined,
      status,
    });

    const updatedCourse = await Course.findByPk(courseId, {
      include: [
        {
          model: CourseType,
          as: 'courseType',
        },
      ],
    });

    successResponse(res, 'Course updated successfully', updatedCourse, 200);
  } catch (error) {
    console.error('Update course error:', error);
    errorResponse(res, error);
  }
}

export async function deleteCourse(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const courseId = parseInt(String(id), 10);

    if (isNaN(courseId)) {
      badRequestResponse(res, 'Invalid course ID');
      return;
    }

    const course = await Course.findByPk(courseId);

    if (!course) {
      notFoundResponse(res, 'Course not found');
      return;
    }

    await course.destroy();

    successResponse(res, 'Course deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete course error:', error);
    errorResponse(res, error);
  }
}

export async function getCourseBookings(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const courseId = parseInt(String(id), 10);

    if (isNaN(courseId)) {
      badRequestResponse(res, 'Invalid course ID');
      return;
    }

    const bookings = await CourseBooking.findAll({
      where: { courseId },
      include: [
        {
          model: Member,
          as: 'member',
        },
      ],
      order: [['bookingTime', 'DESC']],
    });

    successResponse(res, 'Course bookings retrieved successfully', bookings, 200);
  } catch (error) {
    console.error('Get course bookings error:', error);
    errorResponse(res, error);
  }
}

export async function checkinCourse(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const courseId = parseInt(String(id), 10);

    if (isNaN(courseId)) {
      badRequestResponse(res, 'Invalid course ID');
      return;
    }

    const { memberId } = req.body as CheckinCourseBody;

    if (!memberId) {
      badRequestResponse(res, 'memberId is required');
      return;
    }

    const booking = await CourseBooking.findOne({
      where: {
        courseId,
        memberId,
      },
    });

    if (!booking) {
      notFoundResponse(res, 'Booking not found');
      return;
    }

    await booking.update({
      status: 'attended',
      checkinTime: new Date(),
    });

    successResponse(res, 'Check-in successful', booking, 200);
  } catch (error) {
    console.error('Check-in course error:', error);
    errorResponse(res, error);
  }
}

interface CancelCourseBody {
  cancelReason?: string;
}

interface RescheduleCourseBody {
  newStartTime: string;
  newEndTime: string;
  rescheduleReason?: string;
}

export async function cancelCourse(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const courseId = parseInt(String(id), 10);

    if (isNaN(courseId)) {
      badRequestResponse(res, 'Invalid course ID');
      return;
    }

    const course = await Course.findByPk(courseId);

    if (!course) {
      notFoundResponse(res, 'Course not found');
      return;
    }

    if (course.status === 'completed') {
      badRequestResponse(res, 'Cannot cancel a completed course');
      return;
    }

    if (course.status === 'cancelled') {
      badRequestResponse(res, 'Course is already cancelled');
      return;
    }

    const { cancelReason } = req.body as CancelCourseBody;

    await course.update({
      status: 'cancelled',
    });

    // TODO: 可以在这里添加通知逻辑，通知已预约的会员课程已取消
    // 例如：创建通知记录，发送短信或邮件等

    const updatedCourse = await Course.findByPk(courseId, {
      include: [
        {
          model: CourseType,
          as: 'courseType',
        },
      ],
    });

    successResponse(res, 'Course cancelled successfully', updatedCourse, 200);
  } catch (error) {
    console.error('Cancel course error:', error);
    errorResponse(res, error);
  }
}

export async function rescheduleCourse(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const courseId = parseInt(String(id), 10);

    if (isNaN(courseId)) {
      badRequestResponse(res, 'Invalid course ID');
      return;
    }

    const course = await Course.findByPk(courseId);

    if (!course) {
      notFoundResponse(res, 'Course not found');
      return;
    }

    if (course.status === 'completed') {
      badRequestResponse(res, 'Cannot reschedule a completed course');
      return;
    }

    if (course.status === 'cancelled') {
      badRequestResponse(res, 'Cannot reschedule a cancelled course');
      return;
    }

    const { newStartTime, newEndTime, rescheduleReason } = req.body as RescheduleCourseBody;

    if (!newStartTime || !newEndTime) {
      badRequestResponse(res, 'newStartTime and newEndTime are required');
      return;
    }

    const newStart = new Date(newStartTime);
    const newEnd = new Date(newEndTime);

    if (newStart >= newEnd) {
      badRequestResponse(res, 'newStartTime must be before newEndTime');
      return;
    }

    // 检查教练时间冲突（排除当前课程）
    const conflictingCourses = await Course.findAll({
      where: {
        id: { [Op.ne]: courseId },
        coachId: course.coachId,
        status: ['scheduled', 'ongoing'],
        [Op.or]: [
          {
            startTime: {
              [Op.between]: [newStart, newEnd],
            },
          },
          {
            endTime: {
              [Op.between]: [newStart, newEnd],
            },
          },
          {
            [Op.and]: [
              { startTime: { [Op.lte]: newStart } },
              { endTime: { [Op.gte]: newEnd } },
            ],
          },
        ],
      },
    });

    if (conflictingCourses.length > 0) {
      badRequestResponse(res, 'Coach has conflicting courses at the new time');
      return;
    }

    await course.update({
      startTime: newStart,
      endTime: newEnd,
      status: 'scheduled', // 改期后状态重置为已安排
    });

    // TODO: 可以在这里添加通知逻辑，通知已预约的会员课程已改期
    // 例如：创建通知记录，发送短信或邮件等

    const updatedCourse = await Course.findByPk(courseId, {
      include: [
        {
          model: CourseType,
          as: 'courseType',
        },
      ],
    });

    successResponse(res, 'Course rescheduled successfully', updatedCourse, 200);
  } catch (error) {
    console.error('Reschedule course error:', error);
    errorResponse(res, error);
  }
}
