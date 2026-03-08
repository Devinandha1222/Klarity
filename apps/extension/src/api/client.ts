// API client for communicating with Klarity backend
const API_BASE_URL = 'http://localhost:3001/api/v1';

export async function analyzePolicy(policyUrl: string) {
  const response = await fetch(`${API_BASE_URL}/analyze-policy`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      policyUrl,
      format: 'html',
    }),
  });
  
  if (!response.ok) {
    throw new Error(`Analysis failed: ${response.statusText}`);
  }
  
  return response.json();
}

export async function getConsentResponse(userId: string, domain: string, personaId?: string) {
  const response = await fetch(`${API_BASE_URL}/consent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      userId,
      domain,
      personaId,
    }),
  });
  
  if (!response.ok) {
    throw new Error(`Consent request failed: ${response.statusText}`);
  }
  
  return response.json();
}
