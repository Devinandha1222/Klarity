import express from 'express';
import { PrivacyPersona, ConsentRequest, ConsentResponse } from '@klarity/types';
import { createPersona, getPersonas, validatePersona } from './persona-manager';
import { generateConsentResponse } from './consent-generator';

const app = express();
app.use(express.json());

// In-memory storage (replace with database in production)
const personas = new Map<string, PrivacyPersona[]>();

app.post('/personas', async (req, res) => {
  try {
    const persona: PrivacyPersona = req.body;
    
    // Validate persona
    const validation = validatePersona(persona);
    if (!validation.valid) {
      return res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'Invalid persona configuration',
        details: validation.errors,
      });
    }
    
    // Store persona
    const userPersonas = personas.get(persona.userId) || [];
    userPersonas.push(persona);
    personas.set(persona.userId, userPersonas);
    
    res.status(201).json(persona);
  } catch (error) {
    res.status(500).json({
      code: 'PERSONA_CREATION_ERROR',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

app.get('/personas/:userId', (req, res) => {
  const { userId } = req.params;
  const userPersonas = personas.get(userId) || [];
  res.json(userPersonas);
});

app.post('/consent', (req, res) => {
  try {
    const request: ConsentRequest = req.body;
    const userPersonas = personas.get(request.userId) || [];
    
    // Find persona (use specified or default)
    let persona = userPersonas.find(p => p.id === request.personaId);
    if (!persona) {
      persona = userPersonas.find(p => p.isDefault);
    }
    
    if (!persona) {
      return res.status(404).json({
        code: 'PERSONA_NOT_FOUND',
        message: 'No persona found for user',
      });
    }
    
    const response: ConsentResponse = generateConsentResponse(persona, request.domain);
    res.json(response);
  } catch (error) {
    res.status(500).json({
      code: 'CONSENT_ERROR',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Consent Vault Service listening on port ${PORT}`);
});
