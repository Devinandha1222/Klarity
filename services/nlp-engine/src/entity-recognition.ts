export interface PrivacyEntity {
  type: 'data_type' | 'purpose' | 'third_party' | 'retention' | 'security' | 'user_right';
  value: string;
  context: string;
  confidence: number;
}

const PRIVACY_PATTERNS = {
  data_types: [
    /personal\s+information/gi,
    /email\s+address/gi,
    /phone\s+number/gi,
    /location\s+data/gi,
    /browsing\s+history/gi,
    /ip\s+address/gi,
    /cookies/gi,
    /device\s+information/gi,
  ],
  third_parties: [
    /share.*with\s+third\s+parties/gi,
    /sell.*to\s+advertisers/gi,
    /disclose.*to\s+partners/gi,
    /transfer.*to.*affiliates/gi,
  ],
  retention: [
    /retain.*for\s+(\d+)\s+(days?|months?|years?)/gi,
    /keep.*until/gi,
    /store.*indefinitely/gi,
    /delete.*after/gi,
  ],
  security: [
    /encrypt/gi,
    /ssl|tls/gi,
    /secure\s+storage/gi,
    /end-to-end\s+encryption/gi,
    /two-factor\s+authentication/gi,
  ],
  user_rights: [
    /right\s+to\s+access/gi,
    /right\s+to\s+delete/gi,
    /opt-out/gi,
    /unsubscribe/gi,
    /data\s+portability/gi,
  ],
};

export function recognizeEntities(text: string): PrivacyEntity[] {
  const entities: PrivacyEntity[] = [];
  
  // Extract data types
  for (const pattern of PRIVACY_PATTERNS.data_types) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      entities.push({
        type: 'data_type',
        value: match[0],
        context: extractContext(text, match.index || 0),
        confidence: 0.8,
      });
    }
  }
  
  // Extract third party sharing
  for (const pattern of PRIVACY_PATTERNS.third_parties) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      entities.push({
        type: 'third_party',
        value: match[0],
        context: extractContext(text, match.index || 0),
        confidence: 0.85,
      });
    }
  }
  
  // Extract retention policies
  for (const pattern of PRIVACY_PATTERNS.retention) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      entities.push({
        type: 'retention',
        value: match[0],
        context: extractContext(text, match.index || 0),
        confidence: 0.75,
      });
    }
  }
  
  // Extract security measures
  for (const pattern of PRIVACY_PATTERNS.security) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      entities.push({
        type: 'security',
        value: match[0],
        context: extractContext(text, match.index || 0),
        confidence: 0.9,
      });
    }
  }
  
  // Extract user rights
  for (const pattern of PRIVACY_PATTERNS.user_rights) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      entities.push({
        type: 'user_right',
        value: match[0],
        context: extractContext(text, match.index || 0),
        confidence: 0.85,
      });
    }
  }
  
  return entities;
}

function extractContext(text: string, position: number, contextLength: number = 100): string {
  const start = Math.max(0, position - contextLength);
  const end = Math.min(text.length, position + contextLength);
  return text.substring(start, end).trim();
}
