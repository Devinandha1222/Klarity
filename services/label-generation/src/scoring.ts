import { DataFact, RedFlag, GreenFlag } from '@klarity/types';

const BASE_SCORE = 100;
const RED_FLAG_PENALTIES = {
  low: 10,
  medium: 20,
  high: 30,
};
const GREEN_FLAG_BONUSES = {
  low: 5,
  medium: 10,
  high: 15,
};

export function calculateScore(
  dataFacts: DataFact[],
  redFlags: RedFlag[],
  greenFlags: GreenFlag[]
): number {
  let score = BASE_SCORE;
  
  // Apply red flag penalties
  for (const flag of redFlags) {
    const penalty = RED_FLAG_PENALTIES[flag.severity];
    score -= penalty;
  }
  
  // Apply green flag bonuses (but don't exceed base score)
  for (const flag of greenFlags) {
    const bonus = GREEN_FLAG_BONUSES.high; // All green flags get high bonus
    score += bonus;
  }
  
  // Apply confidence weighting from data facts
  const avgConfidence = dataFacts.length > 0
    ? dataFacts.reduce((sum, f) => sum + f.confidence, 0) / dataFacts.length
    : 1;
  
  score = Math.round(score * avgConfidence);
  
  // Clamp to 1-100 range
  return Math.max(1, Math.min(100, score));
}
