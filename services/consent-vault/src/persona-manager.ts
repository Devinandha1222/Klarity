import { PrivacyPersona, PrivacyPersonaSchema } from '@klarity/types';
import { v4 as uuidv4 } from 'uuid';

interface ValidationResult {
  valid: boolean;
  errors?: Record<string, string>;
}

export function createPersona(
  userId: string,
  name: string,
  preferences: PrivacyPersona['preferences'],
  isDefault: boolean = false
): PrivacyPersona {
  return {
    id: uuidv4(),
    userId,
    name,
    isDefault,
    preferences,
    customRules: [],
  };
}

export function getPersonas(userId: string, storage: Map<string, PrivacyPersona[]>): PrivacyPersona[] {
  return storage.get(userId) || [];
}

export function validatePersona(persona: PrivacyPersona): ValidationResult {
  try {
    PrivacyPersonaSchema.parse(persona);
    return { valid: true };
  } catch (error: any) {
    const errors: Record<string, string> = {};
    
    if (error.errors) {
      for (const err of error.errors) {
        errors[err.path.join('.')] = err.message;
      }
    }
    
    return {
      valid: false,
      errors,
    };
  }
}
