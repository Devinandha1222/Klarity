import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { setupRoutes } from './routes';
import { errorHandler } from './middleware/error-handler';
import { requestLogger } from './middleware/logger';

const app = express();

// Security middleware - relaxed for development
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP for development
  crossOriginEmbedderPolicy: false,
}));

// CORS - allow all origins for development (including Chrome extensions)
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
}));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use(requestLogger);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      nlpEngine: process.env.NLP_ENGINE_URL || 'http://localhost:3004',      
      labelGeneration: process.env.LABEL_GENERATION_URL || 'http://localhost:3002',
      consentVault: process.env.CONSENT_VAULT_URL || 'http://localhost:3003',
    }
  });
});
// Setup API routes
setupRoutes(app);

// Error handling
app.use(errorHandler);

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`API Gateway listening on port ${PORT}`);
});
export default app;
