import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

interface JWTPayload {
  id: string;
  email: string;
  role: string;
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  try {
    // Check for JWT token in Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
      (req as any).user = decoded;
      return next();
    }
    
    // Check for API key in header
    const apiKey = req.headers['x-api-key'];
    if (apiKey) {
      // Validate API key (simplified - use database in production)
      if (validateApiKey(apiKey as string)) {
        (req as any).user = { id: 'api-user', role: 'service' };
        return next();
      }
    }
    
    res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'Authentication required',
    });
  } catch (error) {
    res.status(401).json({
      code: 'INVALID_TOKEN',
      message: 'Invalid or expired token',
    });
  }
}

function validateApiKey(apiKey: string): boolean {
  // Simplified validation - in production, check against database
  return apiKey.length > 20;
}

export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}
