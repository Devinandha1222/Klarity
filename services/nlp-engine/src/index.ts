import express from 'express';
import { analyzePolicy } from './analyzer';
import { PolicyAnalysisRequest, PolicyAnalysisResponse } from '@klarity/types';

const app = express();
app.use(express.json());

app.post('/analyze', async (req, res) => {
  try {
    const request: PolicyAnalysisRequest = req.body;
    const response: PolicyAnalysisResponse = await analyzePolicy(request);
    res.json(response);
  } catch (error) {
    res.status(500).json({
      code: 'ANALYSIS_ERROR',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`NLP Engine Service listening on port ${PORT}`);
});
