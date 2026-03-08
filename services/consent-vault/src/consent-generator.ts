import { PrivacyPersona, ConsentResponse } from '@klarity/types';
import { evaluateRules } from './rules-engine';

export function generateConsentResponse(persona: PrivacyPersona, domain: string): ConsentResponse {
  const { preferences, customRules } = persona;
  
  // Evaluate custom rules for this domain
  const ruleResults = evaluateRules(customRules, domain);
  
  // Generate Global Privacy Control header
  const globalPrivacyControl = preferences.dataSharing === 'strict' || 
    ruleResults.some(r => r.action === 'block');
  
  // Generate Do Not Track header
  const doNotTrack = preferences.tracking === 'none';
  
  // Generate custom headers
  const customHeaders: Record<string, string> = {};
  
  if (globalPrivacyControl) {
    customHeaders['Sec-GPC'] = '1';
  }
  
  if (doNotTrack) {
    customHeaders['DNT'] = '1';
  }
  
  // Generate recommendations
  const recommendations = generateRecommendations(persona, ruleResults);
  
  return {
    globalPrivacyControl,
    doNotTrack,
    customHeaders,
    recommendations,
  };
}

function generateRecommendations(
  persona: PrivacyPersona,
  ruleResults: Array<{ action: string; message?: string }>
): string[] {
  const recommendations: string[] = [];
  
  // Add rule-based recommendations
  for (const result of ruleResults) {
    if (result.message) {
      recommendations.push(result.message);
    }
  }
  
  // Add preference-based recommendations
  if (persona.preferences.dataSharing === 'strict') {
    recommendations.push('Consider reviewing data sharing practices before proceeding');
  }
  
  if (persona.preferences.dataRetention === 'minimal') {
    recommendations.push('Request data deletion after service use');
  }
  
  return recommendations;
}
