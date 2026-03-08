import { Express } from 'express';
import axios from 'axios';
import { authenticate } from '../middleware/auth';
import { rateLimiter } from '../middleware/rate-limit';
import { PrivacyPersona, ConsentRequest, ConsentResponse } from '@klarity/types';

const CONSENT_VAULT_URL = process.env.CONSENT_VAULT_URL || 'http://localhost:3003';

export function setupConsentRoutes(app: Express): void {
  // Create privacy persona
  app.post(
    '/api/v1/personas',
    authenticate,
    rateLimiter({ max: 50, windowMs: 60 * 60 * 1000 }), // 50 requests per hour
    async (req, res, next) => {
      try {
        const persona: PrivacyPersona = req.body;
        
        // Forward to Consent Vault
        const response = await axios.post(
          `${CONSENT_VAULT_URL}/personas`,
          persona,
          { timeout: 5000 }
        );
        
        res.status(201).json(response.data);
      } catch (error) {
        next(error);
      }
    }
  );
  
  // Get user personas
  app.get(
    '/api/v1/personas/:userId',
    authenticate,
    rateLimiter({ max: 100, windowMs: 60 * 60 * 1000 }), // 100 requests per hour
    async (req, res, next) => {
      try {
        const { userId } = req.params;
        
        // Forward to Consent Vault
        const response = await axios.get(
          `${CONSENT_VAULT_URL}/personas/${userId}`,
          { timeout: 5000 }
        );
        
        res.json(response.data);
      } catch (error) {
        next(error);
      }
    }
  );
  
  // Get consent response
  app.post(
    '/api/v1/consent',
    rateLimiter({ max: 500, windowMs: 60 * 60 * 1000 }), // 500 requests per hour
    async (req, res, next) => {
      try {
        const request: ConsentRequest = req.body;
        
        // Forward to Consent Vault
        const response = await axios.post<ConsentResponse>(
          `${CONSENT_VAULT_URL}/consent`,
          request,
          { timeout: 5000 }
        );
        
        res.json(response.data);
      } catch (error) {
        next(error);
      }
    }
  );
}
