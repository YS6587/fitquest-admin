import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as equipmentController from '../controllers/equipmentController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/equipment - Get equipment list (with pagination and filters)
router.get(
  '/',
  requirePermission('equipment:read'),
  async (req: Request, res: Response) => {
    await equipmentController.getEquipmentList(req, res);
  }
);

// GET /api/v1/equipment/:id - Get equipment by ID
router.get(
  '/:id',
  requirePermission('equipment:read'),
  async (req: Request, res: Response) => {
    await equipmentController.getEquipmentById(req, res);
  }
);

// POST /api/v1/equipment - Create new equipment
router.post(
  '/',
  requirePermission('equipment:create'),
  async (req: Request, res: Response) => {
    await equipmentController.createEquipment(req, res);
  }
);

// PUT /api/v1/equipment/:id - Update equipment
router.put(
  '/:id',
  requirePermission('equipment:update'),
  async (req: Request, res: Response) => {
    await equipmentController.updateEquipment(req, res);
  }
);

// DELETE /api/v1/equipment/:id - Delete equipment
router.delete(
  '/:id',
  requirePermission('equipment:delete'),
  async (req: Request, res: Response) => {
    await equipmentController.deleteEquipment(req, res);
  }
);

// GET /api/v1/equipment/:id/maintenance - Get equipment maintenance records
router.get(
  '/:id/maintenance',
  requirePermission('equipment:read'),
  async (req: Request, res: Response) => {
    await equipmentController.getMaintenanceRecords(req, res);
  }
);

// POST /api/v1/equipment/:id/maintenance - Create maintenance record
router.post(
  '/:id/maintenance',
  requirePermission('equipment:update'),
  async (req: Request, res: Response) => {
    await equipmentController.createMaintenanceRecord(req, res);
  }
);

export default router;
