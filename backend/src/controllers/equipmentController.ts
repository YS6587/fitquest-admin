import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Equipment, EquipmentMaintenance } from '../models/index.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetEquipmentQuery {
  page?: string;
  pageSize?: string;
  search?: string;
  type?: string;
  status?: string;
  location?: string;
}

interface CreateEquipmentBody {
  name: string;
  type: string;
  serialNumber?: string;
  purchaseDate?: string;
  status?: 'active' | 'maintenance' | 'retired';
  location?: string;
  notes?: string;
}

interface UpdateEquipmentBody {
  name?: string;
  type?: string;
  serialNumber?: string;
  purchaseDate?: string;
  status?: 'active' | 'maintenance' | 'retired';
  location?: string;
  notes?: string;
}

interface CreateMaintenanceBody {
  maintenanceDate: string;
  description: string;
  cost?: number;
}

export async function getEquipmentList(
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
      location,
    } = req.query as GetEquipmentQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    // Build where clause
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { serialNumber: { [Op.like]: `%${search}%` } },
        { location: { [Op.like]: `%${search}%` } },
      ];
    }

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    if (location) {
      where.location = { [Op.like]: `%${location}%` };
    }

    // Query with pagination
    const { count, rows } = await Equipment.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Equipment retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get equipment list error:', error);
    errorResponse(res, error);
  }
}

export async function getEquipmentById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const equipmentId = parseInt(String(id), 10);

    if (isNaN(equipmentId)) {
      badRequestResponse(res, 'Invalid equipment ID');
      return;
    }

    const equipment = await Equipment.findByPk(equipmentId, {
      include: [
        {
          model: EquipmentMaintenance,
          as: 'maintenanceRecords',
          order: [['maintenanceDate', 'DESC']],
        },
      ],
    });

    if (!equipment) {
      notFoundResponse(res, 'Equipment not found');
      return;
    }

    successResponse(res, 'Equipment retrieved successfully', equipment, 200);
  } catch (error) {
    console.error('Get equipment by ID error:', error);
    errorResponse(res, error);
  }
}

export async function createEquipment(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      name,
      type,
      serialNumber,
      purchaseDate,
      status = 'active',
      location,
      notes,
    } = req.body as CreateEquipmentBody;

    // Validate required fields
    if (!name || !type) {
      badRequestResponse(res, 'Name and type are required');
      return;
    }

    // Check if serial number already exists (if provided)
    if (serialNumber) {
      const existingEquipment = await Equipment.findOne({ where: { serialNumber } });
      if (existingEquipment) {
        badRequestResponse(res, 'Serial number already exists');
        return;
      }
    }

    // Create equipment
    const equipment = await Equipment.create({
      name,
      type,
      serialNumber,
      purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined,
      status,
      location,
      notes,
    });

    // Fetch created equipment
    const createdEquipment = await Equipment.findByPk(equipment.id);

    successResponse(res, 'Equipment created successfully', createdEquipment, 201);
  } catch (error) {
    console.error('Create equipment error:', error);
    errorResponse(res, error);
  }
}

export async function updateEquipment(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const equipmentId = parseInt(String(id), 10);

    if (isNaN(equipmentId)) {
      badRequestResponse(res, 'Invalid equipment ID');
      return;
    }

    const equipment = await Equipment.findByPk(equipmentId);

    if (!equipment) {
      notFoundResponse(res, 'Equipment not found');
      return;
    }

    const {
      name,
      type,
      serialNumber,
      purchaseDate,
      status,
      location,
      notes,
    } = req.body as UpdateEquipmentBody;

    // Check if serial number is being updated and already exists
    if (serialNumber && serialNumber !== equipment.serialNumber) {
      const existingEquipment = await Equipment.findOne({ where: { serialNumber } });
      if (existingEquipment) {
        badRequestResponse(res, 'Serial number already exists');
        return;
      }
    }

    // Update equipment
    await equipment.update({
      name,
      type,
      serialNumber,
      purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined,
      status,
      location,
      notes,
    });

    // Fetch updated equipment
    const updatedEquipment = await Equipment.findByPk(equipmentId);

    successResponse(res, 'Equipment updated successfully', updatedEquipment, 200);
  } catch (error) {
    console.error('Update equipment error:', error);
    errorResponse(res, error);
  }
}

export async function deleteEquipment(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const equipmentId = parseInt(String(id), 10);

    if (isNaN(equipmentId)) {
      badRequestResponse(res, 'Invalid equipment ID');
      return;
    }

    const equipment = await Equipment.findByPk(equipmentId);

    if (!equipment) {
      notFoundResponse(res, 'Equipment not found');
      return;
    }

    // Delete equipment (maintenance records will be deleted by CASCADE)
    await equipment.destroy();

    successResponse(res, 'Equipment deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete equipment error:', error);
    errorResponse(res, error);
  }
}

export async function getMaintenanceRecords(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const equipmentId = parseInt(String(id), 10);

    if (isNaN(equipmentId)) {
      badRequestResponse(res, 'Invalid equipment ID');
      return;
    }

    const equipment = await Equipment.findByPk(equipmentId);

    if (!equipment) {
      notFoundResponse(res, 'Equipment not found');
      return;
    }

    const maintenanceRecords = await EquipmentMaintenance.findAll({
      where: { equipmentId },
      order: [['maintenanceDate', 'DESC']],
    });

    successResponse(
      res,
      'Maintenance records retrieved successfully',
      maintenanceRecords,
      200
    );
  } catch (error) {
    console.error('Get maintenance records error:', error);
    errorResponse(res, error);
  }
}

export async function createMaintenanceRecord(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { id } = req.params;
    const equipmentId = parseInt(String(id), 10);

    if (isNaN(equipmentId)) {
      badRequestResponse(res, 'Invalid equipment ID');
      return;
    }

    const equipment = await Equipment.findByPk(equipmentId);

    if (!equipment) {
      notFoundResponse(res, 'Equipment not found');
      return;
    }

    const {
      maintenanceDate,
      description,
      cost,
    } = req.body as CreateMaintenanceBody;

    // Validate required fields
    if (!maintenanceDate || !description) {
      badRequestResponse(res, 'Maintenance date and description are required');
      return;
    }

    // Create maintenance record
    const maintenanceRecord = await EquipmentMaintenance.create({
      equipmentId,
      maintenanceDate: new Date(maintenanceDate),
      description,
      cost,
    });

    // Fetch created maintenance record
    const createdRecord = await EquipmentMaintenance.findByPk(maintenanceRecord.id);

    successResponse(res, 'Maintenance record created successfully', createdRecord, 201);
  } catch (error) {
    console.error('Create maintenance record error:', error);
    errorResponse(res, error);
  }
}
