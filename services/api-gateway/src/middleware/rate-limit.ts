import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

interface RateLimitOptions {
  max: number;
  windowMs: number;
}

export function rateLimiter(options: RateLimitOptions) {
  return rateLimit({
    windowMs: options.windowMs,
    max: options.max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req: Request, res: Response) => {
      res.status(429).json({
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests, please try again later',
        retryAfter: res.getHeader('Retry-After'),
      });
    },
    keyGenerator: (req: Request) => {
      // Use user ID if authenticated, otherwise IP address
      return (req as any).user?.id || req.ip || 'unknown';
    },
  });
}
