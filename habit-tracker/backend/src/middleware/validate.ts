import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import type { ApiResponse } from '../types/index.js';

export function validate<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response<ApiResponse>, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const messages = error.errors.map((e) => e.message).join(', ');
        res.status(400).json({
          success: false,
          error: messages,
        });
        return;
      }
      res.status(400).json({
        success: false,
        error: 'Invalid request body',
      });
    }
  };
}

export function validateQuery<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response<ApiResponse>, next: NextFunction): void => {
    try {
      req.query = schema.parse(req.query) as typeof req.query;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const messages = error.errors.map((e) => e.message).join(', ');
        res.status(400).json({
          success: false,
          error: messages,
        });
        return;
      }
      res.status(400).json({
        success: false,
        error: 'Invalid query parameters',
      });
    }
  };
}
