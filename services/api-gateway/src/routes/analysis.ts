import { Express } from 'express';
import axios from 'axios';
import { authenticate } from '../middleware/auth';
import { rateLimiter } from '../middleware/rate-limit';
import { PolicyAnalysisRequest, PolicyAnalysisResponse } from '@klarity/types';

const NLP_ENGINE_URL = process.env.NLP_ENGINE_URL || 'http://localhost:3004';

export function setupAnalysisRoutes(app: Express): void {
  // Public API endpoint for policy analysis
  app.post(
    '/api/v1/analyze-policy',
    rateLimiter({ max: 100, windowMs: 15 * 60 * 1000 }), // 100 requests per 15 minutes
    async (req, res, next) => {
      try {
        const request: PolicyAnalysisRequest = req.body;
        
        // Validate request
        if (!request.policyUrl && !request.policyText) {
          return res.status(400).json({
            code: 'INVALID_REQUEST',
            message: 'Either policyUrl or policyText must be provided',
          });
        }
        
        // Forward to NLP Engine
        const response = await axios.post<PolicyAnalysisResponse>(
          `${NLP_ENGINE_URL}/analyze`,
          request,
          { timeout: 30000 }
        );
        
        res.json(response.data);
      } catch (error) {
        next(error);
      }
    }
  );
  
  // Authenticated endpoint for batch analysis
  app.post(
    '/api/v1/analyze-batch',
    authenticate,
    rateLimiter({ max: 10, windowMs: 60 * 1000 }), // 10 requests per minute
    async (req, res, next) => {
      try {
        const requests: PolicyAnalysisRequest[] = req.body.policies;
        
        if (!Array.isArray(requests) || requests.length === 0) {
          return res.status(400).json({
            code: 'INVALID_REQUEST',
            message: 'policies must be a non-empty array',
          });
        }
        
        // Process in parallel
        const results = await Promise.allSettled(
          requests.map(request =>
            axios.post<PolicyAnalysisResponse>(
              `${NLP_ENGINE_URL}/analyze`,
              request,
              { timeout: 30000 }
            )
          )
        );
        
        const responses = results.map((result, index) => ({
          index,
          status: result.status,
          data: result.status === 'fulfilled' ? result.value.data : null,
          error: result.status === 'rejected' ? result.reason.message : null,
        }));
        
        res.json({ results: responses });
      } catch (error) {
        next(error);
      }
    }
  );
}
