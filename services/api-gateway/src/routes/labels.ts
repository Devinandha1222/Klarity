import { Express } from 'express';
import axios from 'axios';
import { rateLimiter } from '../middleware/rate-limit';
import { LabelGenerationRequest, LabelGenerationResponse } from '@klarity/types';

const LABEL_GENERATION_URL = process.env.LABEL_GENERATION_URL || 'http://localhost:3002';

export function setupLabelRoutes(app: Express): void {
  app.post(
    '/api/v1/generate-label',
    rateLimiter({ max: 200, windowMs: 15 * 60 * 1000 }), // 200 requests per 15 minutes
    async (req, res, next) => {
      try {
        const request: LabelGenerationRequest = req.body;
        
        // Validate request
        if (!request.dataFacts || !request.domain) {
          return res.status(400).json({
            code: 'INVALID_REQUEST',
            message: 'dataFacts and domain are required',
          });
        }
        
        // Forward to Label Generation Service
        const response = await axios.post<LabelGenerationResponse>(
          `${LABEL_GENERATION_URL}/generate-label`,
          request,
          { timeout: 10000 }
        );
        
        res.json(response.data);
      } catch (error) {
        next(error);
      }
    }
  );
}
