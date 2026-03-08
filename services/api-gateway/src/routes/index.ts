import { Express } from 'express';
import { setupAnalysisRoutes } from './analysis';
import { setupLabelRoutes } from './labels';
import { setupConsentRoutes } from './consent';
import { setupWebhookRoutes } from './webhooks';

export function setupRoutes(app: Express): void {
  // API v1 routes
  setupAnalysisRoutes(app);
  setupLabelRoutes(app);
  setupConsentRoutes(app);
  setupWebhookRoutes(app);
}
