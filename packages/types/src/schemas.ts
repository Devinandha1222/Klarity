import { z } from 'zod';

// User Schemas
export const PersonaPreferencesSchema = z.object({
  dataSharing: z.enum(['strict', 'moderate', 'permissive']),
  dataRetention: z.enum(['minimal', 'standard', 'extended']),
  tracking: z.enum(['none', 'functional', 'all']),
  thirdPartySharing: z.boolean(),
});

export const CustomRuleSchema = z.object({
  id: z.string().uuid(),
  domain: z.string().optional(),
  condition: z.string().min(1),
  action: z.enum(['allow', 'block', 'warn']),
  priority: z.number().int().min(0).max(100),
});

export const PrivacyPersonaSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string().min(1).max(100),
  isDefault: z.boolean(),
  preferences: PersonaPreferencesSchema,
  customRules: z.array(CustomRuleSchema),
});

// Analysis Schemas
export const DataFactSchema = z.object({
  category: z.enum(['data_sharing', 'retention', 'collection', 'security']),
  description: z.string().min(1),
  severity: z.enum(['low', 'medium', 'high']),
  confidence: z.number().min(0).max(1),
});

export const RedFlagSchema = z.object({
  id: z.string().uuid(),
  description: z.string().min(1),
  severity: z.enum(['low', 'medium', 'high']),
  impact: z.string().min(1),
});

export const GreenFlagSchema = z.object({
  id: z.string().uuid(),
  description: z.string().min(1),
  benefit: z.string().min(1),
});

export const PolicyAnalysisSchema = z.object({
  id: z.string().uuid(),
  domain: z.string().min(1),
  policyUrl: z.string().url(),
  policyHash: z.string().min(1),
  dataFacts: z.array(DataFactSchema),
  redFlags: z.array(RedFlagSchema),
  greenFlags: z.array(GreenFlagSchema),
  privacyScore: z.number().int().min(1).max(100),
  analysisVersion: z.string(),
  analyzedAt: z.date(),
  expiresAt: z.date(),
});

// Service Integration Schemas
export const PrivacyActionSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(['data_deletion', 'opt_out', 'preference_update']),
  status: z.enum(['pending', 'completed', 'failed', 'manual_required']),
  automationScript: z.string().optional(),
  manualInstructions: z.array(z.string()).optional(),
  executedAt: z.date().optional(),
});

export const ConnectedServiceSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  domain: z.string().min(1),
  serviceName: z.string().min(1),
  accountIdentifier: z.string().min(1),
  connectionMethod: z.enum(['oauth', 'api_key', 'manual']),
  privacyActions: z.array(PrivacyActionSchema),
  lastSyncAt: z.date(),
});

// Label Schemas
export const LabelSectionSchema = z.object({
  title: z.string().min(1),
  items: z.array(z.string()),
  severity: z.enum(['low', 'medium', 'high']),
});

export const PrivacyNutritionLabelSchema = z.object({
  domain: z.string().min(1),
  privacyScore: z.number().int().min(1).max(100),
  sections: z.object({
    dataCollection: LabelSectionSchema,
    dataSharing: LabelSectionSchema,
    dataRetention: LabelSectionSchema,
    userRights: LabelSectionSchema,
  }),
  visualElements: z.object({
    colorCode: z.enum(['green', 'yellow', 'red']),
    iconSet: z.array(z.string()),
    warningBadges: z.array(z.string()),
  }),
  generatedAt: z.date(),
});
