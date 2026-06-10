import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/rbacMiddleware.js';
import * as productController from '../controllers/productController.js';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// GET /api/v1/products - Get product list (with pagination and filters)
router.get(
  '/',
  requirePermission('product:read'),
  async (req: Request, res: Response) => {
    await productController.getProducts(req, res);
  }
);

// GET /api/v1/products/:id - Get product by ID
router.get(
  '/:id',
  requirePermission('product:read'),
  async (req: Request, res: Response) => {
    await productController.getProductById(req, res);
  }
);

// POST /api/v1/products - Create new product
router.post(
  '/',
  requirePermission('product:create'),
  async (req: Request, res: Response) => {
    await productController.createProduct(req, res);
  }
);

// PUT /api/v1/products/:id - Update product
router.put(
  '/:id',
  requirePermission('product:update'),
  async (req: Request, res: Response) => {
    await productController.updateProduct(req, res);
  }
);

// DELETE /api/v1/products/:id - Delete product
router.delete(
  '/:id',
  requirePermission('product:delete'),
  async (req: Request, res: Response) => {
    await productController.deleteProduct(req, res);
  }
);

export default router;
