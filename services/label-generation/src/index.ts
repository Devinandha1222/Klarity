import express from 'express';
import { generateLabel } from './generator';
import { LabelGenerationRequest, LabelGenerationResponse } from '@klarity/types';

const app = express();
app.use(express.json());

app.post('/generate-label', async (req, res) => {
  try {
    const request: LabelGenerationRequest = req.body;
    const response: LabelGenerationResponse = generateLabel(request);
    res.json(response);
  } catch (error) {
    res.status(500).json({
      code: 'LABEL_GENERATION_ERROR',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Label Generation Service listening on port ${PORT}`);
});
