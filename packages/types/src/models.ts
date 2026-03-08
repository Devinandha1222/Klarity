// User and Preference Models
export interface User {
  id: string;
  email: string;
  encryptedPreferences: string;
  createdAt: Date;
  lastActive: Date;
}

export interface PersonaPreferences {
  dataSharing: 'strict' | 'moderate' | 'permissive';
  dataRetention: 'minimal' | 'standard' | 'extended';
  tracking: 'none' | 'functional' | 'all';
  thirdPartySharing: boolean;
}

export interface CustomRule {
  id: string;
  domain?: string;
  condition: string;
  action: 'allow' | 'block' | 'warn';
  priority: number;
}

export interface PrivacyPersona {
  id: string;
  userId: string;
  name: string;
  isDefault: boolean;
  preferences: PersonaPreferences;
  customRules: CustomRule[];
}

// Analysis Models
export type DataFactCategory = 'data_sharing' | 'retention' | 'collection' | 'security';
export type Severity = 'low' | 'medium' | 'high';

export interface DataFact {
  category: DataFactCategory;
  description: string;
  severity: Severity;
  confidence: number;
}

export interface RedFlag {
  id: string;
  description: string;
  severity: Severity;
  impact: string;
}

export interface GreenFlag {
  id: string;
  description: string;
  benefit: string;
}

export interface PolicyAnalysis {
  id: string;
  domain: string;
  policyUrl: string;
  policyHash: string;
  dataFacts: DataFact[];
  redFlags: RedFlag[];
  greenFlags: GreenFlag[];
  privacyScore: number;
  analysisVersion: string;
  analyzedAt: Date;
  expiresAt: Date;
}

// Service Integration Models
export type ConnectionMethod = 'oauth' | 'api_key' | 'manual';
export type PrivacyActionType = 'data_deletion' | 'opt_out' | 'preference_update';
export type PrivacyActionStatus = 'pending' | 'completed' | 'failed' | 'manual_required';

export interface PrivacyAction {
  id: string;
  type: PrivacyActionType;
  status: PrivacyActionStatus;
  automationScript?: string;
  manualInstructions?: string[];
  executedAt?: Date;
}

export interface ConnectedService {
  id: string;
  userId: string;
  domain: string;
  serviceName: string;
  accountIdentifier: string;
  connectionMethod: ConnectionMethod;
  privacyActions: PrivacyAction[];
  lastSyncAt: Date;
}

// Label Models
export type ColorCode = 'green' | 'yellow' | 'red';

export interface LabelSection {
  title: string;
  items: string[];
  severity: Severity;
}

export interface PrivacyNutritionLabel {
  domain: string;
  privacyScore: number;
  sections: {
    dataCollection: LabelSection;
    dataSharing: LabelSection;
    dataRetention: LabelSection;
    userRights: LabelSection;
  };
  visualElements: {
    colorCode: ColorCode;
    iconSet: string[];
    warningBadges: string[];
  };
  generatedAt: Date;
}
