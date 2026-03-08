import { CustomRule } from '@klarity/types';

interface RuleEvaluationResult {
  action: 'allow' | 'block' | 'warn';
  message?: string;
}

export function evaluateRules(rules: CustomRule[], domain: string): RuleEvaluationResult[] {
  const results: RuleEvaluationResult[] = [];
  
  // Sort rules by priority (higher priority first)
  const sortedRules = [...rules].sort((a, b) => b.priority - a.priority);
  
  for (const rule of sortedRules) {
    // Check if rule applies to this domain
    if (rule.domain && !matchesDomain(domain, rule.domain)) {
      continue;
    }
    
    // Evaluate condition (simplified - in production use a proper expression evaluator)
    if (evaluateCondition(rule.condition, domain)) {
      results.push({
        action: rule.action,
        message: `Rule "${rule.id}" triggered: ${rule.action}`,
      });
    }
  }
  
  return results;
}

function matchesDomain(domain: string, pattern: string): boolean {
  // Simple wildcard matching
  const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
  return regex.test(domain);
}

function evaluateCondition(condition: string, domain: string): boolean {
  // Simplified condition evaluation
  // In production, use a proper expression parser
  
  if (condition.includes('domain')) {
    return true; // Simplified - always true if domain is mentioned
  }
  
  return false;
}

export function resolveConflicts(results: RuleEvaluationResult[]): RuleEvaluationResult {
  // Priority: block > warn > allow
  if (results.some(r => r.action === 'block')) {
    return results.find(r => r.action === 'block')!;
  }
  
  if (results.some(r => r.action === 'warn')) {
    return results.find(r => r.action === 'warn')!;
  }
  
  return results[0] || { action: 'allow' };
}
