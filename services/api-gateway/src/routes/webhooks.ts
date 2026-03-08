import { Express } from 'express';
import { authenticate } from '../middleware/auth';
import { rateLimiter } from '../middleware/rate-limit';
import { webhookManager } from '../services/webhook-manager';

export function setupWebhookRoutes(app: Express): void {
  // Register webhook
  app.post(
    '/api/v1/webhooks',
    authenticate,
    rateLimiter({ max: 20, windowMs: 60 * 60 * 1000 }), // 20 requests per hour
    async (req, res, next) => {
      try {
        const { url, events, secret } = req.body;
        const userId = (req as any).user.id;
        
        if (!url || !events || !Array.isArray(events)) {
          return res.status(400).json({
            code: 'INVALID_REQUEST',
            message: 'url and events array are required',
          });
        }
        
        const webhook = await webhookManager.register(userId, url, events, secret);
        res.status(201).json(webhook);
      } catch (error) {
        next(error);
      }
    }
  );
  
  // List webhooks
  app.get(
    '/api/v1/webhooks',
    authenticate,
    async (req, res, next) => {
      try {
        const userId = (req as any).user.id;
        const webhooks = await webhookManager.list(userId);
        res.json(webhooks);
      } catch (error) {
        next(error);
      }
    }
  );
  
  // Delete webhook
  app.delete(
    '/api/v1/webhooks/:webhookId',
    authenticate,
    async (req, res, next) => {
      try {
        const { webhookId } = req.params;
        const userId = (req as any).user.id;
        
        await webhookManager.delete(userId, webhookId);
        res.status(204).send();
      } catch (error) {
        next(error);
      }
    }
  );
}
