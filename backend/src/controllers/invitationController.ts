import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Invitation } from '../models/Invitation.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetInvitationsQuery {
  page?: string;
  pageSize?: string;
  status?: string;
  customerPhone?: string;
}

interface UpdateInvitationStatusBody {
  status: 'pending' | 'confirmed' | 'arrived' | 'rejected' | 'expired';
}

// Status transition rules
const STATUS_TRANSITIONS: Record<string, string[]> = {
  pending: ['confirmed', 'rejected', 'expired'],
  confirmed: ['arrived'],
  arrived: [],
  rejected: [],
  expired: [],
};

export async function getInvitations(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      status,
      customerPhone,
    } = req.query as GetInvitationsQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    // Build where clause
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (customerPhone) {
      where.customerPhone = { [Op.like]: `%${customerPhone}%` };
    }

    // Query with pagination
    const { count, rows } = await Invitation.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Invitations retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get invitations error:', error);
    errorResponse(res, error);
  }
}

export async function getInvitationById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const invitationId = String(id);

    const invitation = await Invitation.findByPk(invitationId);

    if (!invitation) {
      notFoundResponse(res, 'Invitation not found');
      return;
    }

    successResponse(res, 'Invitation retrieved successfully', invitation, 200);
  } catch (error) {
    console.error('Get invitation by ID error:', error);
    errorResponse(res, error);
  }
}

export async function updateInvitationStatus(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const invitationId = String(id);
    const { status } = req.body as UpdateInvitationStatusBody;

    const invitation = await Invitation.findByPk(invitationId);

    if (!invitation) {
      notFoundResponse(res, 'Invitation not found');
      return;
    }

    // Validate status transition
    const currentStatus = invitation.status || 'pending';
    const allowedTransitions = STATUS_TRANSITIONS[currentStatus] || [];

    if (!allowedTransitions.includes(status)) {
      badRequestResponse(
        res,
        `Invalid status transition from ${currentStatus} to ${status}. Allowed: ${allowedTransitions.join(', ') || 'none'}`
      );
      return;
    }

    // Update invitation status
    const updateData: any = { status };

    // Set confirmed_at when status changes to confirmed
    if (status === 'confirmed' && !invitation.confirmedAt) {
      updateData.confirmedAt = new Date();
    }

    await invitation.update(updateData);

    // Fetch updated invitation
    const updatedInvitation = await Invitation.findByPk(invitationId);

    successResponse(res, 'Invitation status updated successfully', updatedInvitation, 200);
  } catch (error) {
    console.error('Update invitation status error:', error);
    errorResponse(res, error);
  }
}

export async function deleteInvitation(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const invitationId = String(id);

    const invitation = await Invitation.findByPk(invitationId);

    if (!invitation) {
      notFoundResponse(res, 'Invitation not found');
      return;
    }

    // Delete invitation
    await invitation.destroy();

    successResponse(res, 'Invitation deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete invitation error:', error);
    errorResponse(res, error);
  }
}
