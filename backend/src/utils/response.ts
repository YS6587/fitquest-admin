import { Response } from 'express';

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data?: T;
  errors?: any[];
}

export function successResponse<T>(
  res: Response,
  message: string,
  data?: T,
  statusCode: number = 200
): Response {
  const response: ApiResponse<T> = {
    code: statusCode,
    message,
    data,
  };
  return res.status(statusCode).json(response);
}

export function errorResponse(
  res: Response,
  error: any,
  statusCode: number = 500
): Response {
  const message = error instanceof Error ? error.message : 'Internal Server Error';
  const errors = (error as any).errors || [];

  const response: ApiResponse = {
    code: statusCode,
    message,
    errors,
  };
  return res.status(statusCode).json(response);
}

export function createdResponse<T>(
  res: Response,
  message: string,
  data?: T
): Response {
  return successResponse(res, message, data, 201);
}

export function badRequestResponse(
  res: Response,
  message: string,
  errors?: any[]
): Response {
  const response: ApiResponse = {
    code: 400,
    message,
    errors,
  };
  return res.status(400).json(response);
}

export function unauthorizedResponse(
  res: Response,
  message: string = 'Unauthorized'
): Response {
  const response: ApiResponse = {
    code: 401,
    message,
  };
  return res.status(401).json(response);
}

export function forbiddenResponse(
  res: Response,
  message: string = 'Forbidden'
): Response {
  const response: ApiResponse = {
    code: 403,
    message,
  };
  return res.status(403).json(response);
}

export function notFoundResponse(
  res: Response,
  message: string = 'Not Found'
): Response {
  const response: ApiResponse = {
    code: 404,
    message,
  };
  return res.status(404).json(response);
}

export function conflictResponse(
  res: Response,
  message: string,
  errors?: any[]
): Response {
  const response: ApiResponse = {
    code: 409,
    message,
    errors,
  };
  return res.status(409).json(response);
}
