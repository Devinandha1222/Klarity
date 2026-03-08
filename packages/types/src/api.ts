import { DataFact, RedFlag, GreenFlag, PrivacyNutritionLabel } from './models';

// NLP Engine API
export interface PolicyAnalysisRequest {
  policyUrl: string;
  policyText?: string;
  format: 'html' | 'pdf' | 'text';
}

export interface PolicyAnalysisResponse {
  dataFacts: DataFact[];
  redFlags: RedFlag[];
  greenFlags: GreenFlag[];
  analysisConfidence: number;
  errors?: string[];
}

// Label Generation API
export interface LabelGenerationRequest {
  dataFacts: DataFact[];
  redFlags: RedFlag[];
  greenFlags: GreenFlag[];
  domain: string;
}

export type LabelGenerationResponse = PrivacyNutritionLabel;

// Consent Vault API
export interface ConsentRequest {
  userId: string;
  domain: string;
  personaId?: string;
}

export interface ConsentResponse {
  globalPrivacyControl: boolean;
  doNotTrack: boolean;
  customHeaders: Record<string, string>;
  recommendations: string[];
}

// Error Response
export interface ErrorResponse {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}
