import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Product } from '../models/Product.js';
import {
  successResponse,
  badRequestResponse,
  notFoundResponse,
  errorResponse,
} from '../utils/response.js';

interface GetProductsQuery {
  page?: string;
  pageSize?: string;
  search?: string;
  category?: string;
  isActive?: string;
}

interface CreateProductBody {
  name: string;
  description?: string;
  price: number;
  category?: string;
  icon?: string;
  stock?: number;
  redeemInfo?: string;
  isActive?: boolean;
}

interface UpdateProductBody {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  icon?: string;
  stock?: number;
  redeemInfo?: string;
  isActive?: boolean;
}

export async function getProducts(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      page = '1',
      pageSize = '10',
      search,
      category,
      isActive,
    } = req.query as GetProductsQuery;

    const pageNum = parseInt(String(page), 10) || 1;
    const pageSizeNum = parseInt(String(pageSize), 10) || 10;
    const offset = (pageNum - 1) * pageSizeNum;

    // Build where clause
    const where: any = {};

    if (search) {
      where.name = { [Op.like]: `%${search}%` };
    }

    if (category) {
      where.category = category;
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    // Query with pagination
    const { count, rows } = await Product.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: pageSizeNum,
      offset,
    });

    successResponse(
      res,
      'Products retrieved successfully',
      {
        items: rows,
        total: count,
        page: pageNum,
        pageSize: pageSizeNum,
      },
      200
    );
  } catch (error) {
    console.error('Get products error:', error);
    errorResponse(res, error);
  }
}

export async function getProductById(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;

    const product = await Product.findByPk(id);

    if (!product) {
      notFoundResponse(res, 'Product not found');
      return;
    }

    successResponse(res, 'Product retrieved successfully', product, 200);
  } catch (error) {
    console.error('Get product by ID error:', error);
    errorResponse(res, error);
  }
}

export async function createProduct(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const {
      name,
      description,
      price,
      category,
      icon,
      stock,
      redeemInfo,
      isActive,
    } = req.body as CreateProductBody;

    // Validate required fields
    if (!name || price === undefined) {
      badRequestResponse(res, 'Name and price are required');
      return;
    }

    // Generate ID
    const id = `PROD${Date.now()}${Math.random().toString(36).substr(2, 9)}`;

    // Create product
    const product = await Product.create({
      id,
      name,
      description,
      price,
      category,
      icon,
      stock,
      redeemInfo,
      isActive: isActive !== undefined ? isActive : true,
    });

    // Fetch created product
    const createdProduct = await Product.findByPk(product.id);

    successResponse(res, 'Product created successfully', createdProduct, 201);
  } catch (error) {
    console.error('Create product error:', error);
    errorResponse(res, error);
  }
}

export async function updateProduct(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;

    const product = await Product.findByPk(id);

    if (!product) {
      notFoundResponse(res, 'Product not found');
      return;
    }

    const {
      name,
      description,
      price,
      category,
      icon,
      stock,
      redeemInfo,
      isActive,
    } = req.body as UpdateProductBody;

    // Update product
    await product.update({
      name,
      description,
      price,
      category,
      icon,
      stock,
      redeemInfo,
      isActive,
    });

    // Fetch updated product
    const updatedProduct = await Product.findByPk(id);

    successResponse(res, 'Product updated successfully', updatedProduct, 200);
  } catch (error) {
    console.error('Update product error:', error);
    errorResponse(res, error);
  }
}

export async function deleteProduct(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;

    const product = await Product.findByPk(id);

    if (!product) {
      notFoundResponse(res, 'Product not found');
      return;
    }

    // Delete product
    await product.destroy();

    successResponse(res, 'Product deleted successfully', null, 200);
  } catch (error) {
    console.error('Delete product error:', error);
    errorResponse(res, error);
  }
}
