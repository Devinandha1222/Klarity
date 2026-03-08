import { Request, Response, NextFunction } from 'express';
import axios from 'axios';

export function errorHandler(
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
): any {
  console.error('Error:', error);
  
  // Handle Axios errors (from service calls)
  if (axios.isAxiosError(error)) {
    const status = error.response?.status || 500;
    const data = error.response?.data || {};
    
    return res.status(status).json({
      code: data.code || 'SERVICE_ERROR',
      message: data.message || 'Error communicating with service',
      details: data.details,
    });
  }
  
  // Handle JWT errors
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      code: 'INVALID_TOKEN',
      message: 'Invalid authentication token',
    });
  }
  
  // Handle validation errors
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      code: 'VALIDATION_ERROR',
      message: error.message,
      details: error.details,
    });
  }
  
  // Default error response
  res.status(500).json({
    code: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred',
  });
}
