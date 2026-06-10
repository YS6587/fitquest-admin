import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { MemberTag, Member, MemberTagRelation } from '../models/index.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetMemberTagsQuery {
  page?: string;
  pageSize?: string;
  search?: string;
  status?: string;
}

interface CreateMemberTagBody {
  name: string;
  color?: string;
  description?: string;
}

interface UpdateMemberTagBody {
  name?: string;
  color?: string;
  description?: string;
  status?: 'active' | 'inactive';
}

interface AddTagToMemberBody {
  tagId: number;
}

export async function getMemberTags(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      search,
      status,
    } = req.query as GetMemberTagsQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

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

    const { count, rows } = await MemberTag.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Member tags retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get member tags error:', error);
    errorResponse(res, error);
  }
}

export async function getMemberTagById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const tagId = parseInt(String(id), 10);

    if (isNaN(tagId)) {
      badRequestResponse(res, 'Invalid tag ID');
      return;
    }

    const tag = await MemberTag.findByPk(tagId);

    if (!tag) {
      notFoundResponse(res, 'Member tag not found');
      return;
    }

    successResponse(res, 'Member tag retrieved successfully', tag, 200);
  } catch (error) {
    console.error('Get member tag by ID error:', error);
    errorResponse(res, error);
  }
}

export async function createMemberTag(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { name, color, description } = req.body as CreateMemberTagBody;

    if (!name) {
      badRequestResponse(res, 'Tag name is required');
      return;
    }

    const tag = await MemberTag.create({
      name,
      color: color || '#409EFF',
      description,
      status: 'active',
    });

    successResponse(res, 'Member tag created successfully', tag, 201);
  } catch (error) {
    console.error('Create member tag error:', error);
    errorResponse(res, error);
  }
}

export async function updateMemberTag(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const tagId = parseInt(String(id), 10);

    if (isNaN(tagId)) {
      badRequestResponse(res, 'Invalid tag ID');
      return;
    }

    const tag = await MemberTag.findByPk(tagId);

    if (!tag) {
      notFoundResponse(res, 'Member tag not found');
      return;
    }

    const { name, color, description, status } = req.body as UpdateMemberTagBody;

    await tag.update({
      name,
      color,
      description,
      status,
    });

    successResponse(res, 'Member tag updated successfully', tag, 200);
  } catch (error) {
    console.error('Update member tag error:', error);
    errorResponse(res, error);
  }
}

export async function deleteMemberTag(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const tagId = parseInt(String(id), 10);

    if (isNaN(tagId)) {
      badRequestResponse(res, 'Invalid tag ID');
      return;
    }

    const tag = await MemberTag.findByPk(tagId);

    if (!tag) {
      notFoundResponse(res, 'Member tag not found');
      return;
    }

    await tag.destroy();

    successResponse(res, 'Member tag deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete member tag error:', error);
    errorResponse(res, error);
  }
}

export async function getMemberTagsByMemberId(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { memberId } = req.params;
    const memberIdNum = parseInt(String(memberId), 10);

    if (isNaN(memberIdNum)) {
      badRequestResponse(res, 'Invalid member ID');
      return;
    }

    const member = await Member.findByPk(memberIdNum);

    if (!member) {
      notFoundResponse(res, 'Member not found');
      return;
    }

    const tags = await member.getTags();

    successResponse(res, 'Member tags retrieved successfully', tags, 200);
  } catch (error) {
    console.error('Get member tags by member ID error:', error);
    errorResponse(res, error);
  }
}

export async function addTagToMember(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { memberId } = req.params;
    const memberIdNum = parseInt(String(memberId), 10);

    if (isNaN(memberIdNum)) {
      badRequestResponse(res, 'Invalid member ID');
      return;
    }

    const { tagId } = req.body as AddTagToMemberBody;

    if (!tagId) {
      badRequestResponse(res, 'tagId is required');
      return;
    }

    const member = await Member.findByPk(memberIdNum);
    if (!member) {
      notFoundResponse(res, 'Member not found');
      return;
    }

    const tag = await MemberTag.findByPk(tagId);
    if (!tag) {
      notFoundResponse(res, 'Tag not found');
      return;
    }

    // Check if relation already exists
    const existingRelation = await MemberTagRelation.findOne({
      where: {
        memberId: memberIdNum,
        tagId,
      },
    });

    if (existingRelation) {
      badRequestResponse(res, 'Member already has this tag');
      return;
    }

    // Add tag to member
    await member.addTag(tag);

    const updatedTags = await member.getTags();

    successResponse(res, 'Tag added to member successfully', updatedTags, 200);
  } catch (error) {
    console.error('Add tag to member error:', error);
    errorResponse(res, error);
  }
}

export async function removeTagFromMember(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { memberId, tagId } = req.params;
    const memberIdNum = parseInt(String(memberId), 10);
    const tagIdNum = parseInt(String(tagId), 10);

    if (isNaN(memberIdNum) || isNaN(tagIdNum)) {
      badRequestResponse(res, 'Invalid member ID or tag ID');
      return;
    }

    const member = await Member.findByPk(memberIdNum);
    if (!member) {
      notFoundResponse(res, 'Member not found');
      return;
    }

    const tag = await MemberTag.findByPk(tagIdNum);
    if (!tag) {
      notFoundResponse(res, 'Tag not found');
      return;
    }

    // Remove tag from member
    await member.removeTag(tag);

    const updatedTags = await member.getTags();

    successResponse(res, 'Tag removed from member successfully', updatedTags, 200);
  } catch (error) {
    console.error('Remove tag from member error:', error);
    errorResponse(res, error);
  }
}
