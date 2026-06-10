import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Team } from '../models/Team.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';
import { v4 as uuidv4 } from 'uuid';

interface GetTeamsQuery {
  page?: string;
  pageSize?: string;
  search?: string;
  status?: string;
}

interface CreateTeamBody {
  name: string;
  description?: string;
  trainerId?: string;
  trainerName?: string;
  members?: string[]; // Array of member IDs
  maxMembers?: number;
  status?: 'active' | 'inactive';
}

interface UpdateTeamBody {
  name?: string;
  description?: string;
  trainerId?: string;
  trainerName?: string;
  members?: string[]; // Array of member IDs
  maxMembers?: number;
  status?: 'active' | 'inactive';
}

export async function getTeams(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      search,
      status,
    } = req.query as GetTeamsQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    // Build where clause
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { trainerName: { [Op.like]: `%${search}%` } },
      ];
    }

    if (status) {
      where.status = status;
    }

    // Query with pagination
    const { count, rows } = await Team.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Teams retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get teams error:', error);
    errorResponse(res, error);
  }
}

export async function getTeamById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;

    const team = await Team.findByPk(id);

    if (!team) {
      notFoundResponse(res, 'Team not found');
      return;
    }

    successResponse(res, 'Team retrieved successfully', team, 200);
  } catch (error) {
    console.error('Get team by ID error:', error);
    errorResponse(res, error);
  }
}

export async function createTeam(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      name,
      description,
      trainerId,
      trainerName,
      members,
      maxMembers,
      status = 'active',
    } = req.body as CreateTeamBody;

    // Validate required fields
    if (!name) {
      badRequestResponse(res, 'Team name is required');
      return;
    }

    // Create team
    const team = await Team.create({
      id: uuidv4().replace(/-/g, '').substring(0, 32),
      name,
      description,
      trainerId,
      trainerName,
      members: (members ? JSON.stringify(members) : null) as any,
      maxMembers,
      status,
      totalWorkouts: 0,
      totalXp: 0,
    });

    // Fetch created team
    const createdTeam = await Team.findByPk(team.id);

    successResponse(res, 'Team created successfully', createdTeam, 201);
  } catch (error) {
    console.error('Create team error:', error);
    errorResponse(res, error);
  }
}

export async function updateTeam(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;

    const team = await Team.findByPk(id);

    if (!team) {
      notFoundResponse(res, 'Team not found');
      return;
    }

    const {
      name,
      description,
      trainerId,
      trainerName,
      members,
      maxMembers,
      status,
    } = req.body as UpdateTeamBody;

    // Update team
    await team.update({
      name,
      description,
      trainerId,
      trainerName,
      members: members ? JSON.stringify(members) : undefined,
      maxMembers,
      status,
    });

    // Fetch updated team
    const updatedTeam = await Team.findByPk(id);

    successResponse(res, 'Team updated successfully', updatedTeam, 200);
  } catch (error) {
    console.error('Update team error:', error);
    errorResponse(res, error);
  }
}

export async function deleteTeam(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;

    const team = await Team.findByPk(id);

    if (!team) {
      notFoundResponse(res, 'Team not found');
      return;
    }

    // Delete team
    await team.destroy();

    successResponse(res, 'Team deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete team error:', error);
    errorResponse(res, error);
  }
}
