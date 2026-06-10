import { Request, Response } from 'express';
import { GymSetting } from '../models/GymSetting.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';
import { v4 as uuidv4 } from 'uuid';

// 获取场馆设置（单条记录，不存在则返回默认值）
export async function getGymSetting(
  req: Request,
  res: Response
): Promise<void> {
  try {
    let setting = await GymSetting.findOne();

    if (!setting) {
      // 不存在则返回默认值
      successResponse(res, '获取场馆设置成功', {
        id: null,
        gymName: 'FitQuest',
        logoUrl: '',
        contactPhone: '',
        address: '',
      });
      return;
    }

    successResponse(res, '获取场馆设置成功', {
      id: setting.id,
      gymName: setting.gymName,
      logoUrl: setting.logoUrl || '',
      contactPhone: setting.contactPhone || '',
      address: setting.address || '',
    });
  } catch (error: any) {
    errorResponse(res, '获取场馆设置失败', error.message);
  }
}

// 保存或更新场馆设置（upsert）
export async function saveGymSetting(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { gymName, logoUrl, contactPhone, address } = req.body;

    if (!gymName || !gymName.trim()) {
      badRequestResponse(res, '场馆名称不能为空');
      return;
    }

    let setting = await GymSetting.findOne();

    if (setting) {
      // 更新
      await setting.update({
        gymName: gymName.trim(),
        logoUrl: logoUrl || '',
        contactPhone: contactPhone || '',
        address: address || '',
      });
    } else {
      // 新建
      setting = await GymSetting.create({
        id: uuidv4().replace(/-/g, '').substring(0, 32),
        gymName: gymName.trim(),
        logoUrl: logoUrl || '',
        contactPhone: contactPhone || '',
        address: address || '',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    successResponse(res, '场馆设置保存成功', {
      id: setting.id,
      gymName: setting.gymName,
      logoUrl: setting.logoUrl || '',
      contactPhone: setting.contactPhone || '',
      address: setting.address || '',
    });
  } catch (error: any) {
    errorResponse(res, '保存场馆设置失败', error.message);
  }
}
