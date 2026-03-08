import { PolicyAnalysisRequest, PolicyAnalysisResponse, DataFact, RedFlag, GreenFlag } from '@klarity/types';
import { extractText } from './text-extraction';
import { recognizeEntities } from './entity-recognition';
import { classifyFlags } from './classification';
import { analyzeWithBedrock } from './bedrock-analyzer';
import { analyzeWithOpenAI } from './openai-analyzer';

const USE_BEDROCK = process.env.USE_BEDROCK === 'true';
const USE_OPENAI = process.env.USE_OPENAI === 'true';

export async function analyzePolicy(request: PolicyAnalysisRequest): Promise<PolicyAnalysisResponse> {
  const errors: string[] = [];
  
  try {
    // Extract text from policy
    const text = await extractText(request);
    
    // Try OpenAI first if enabled
    if (USE_OPENAI) {
      console.log('Using OpenAI GPT for analysis...');
      try {
        const openaiResult = await analyzeWithOpenAI(text);
        return {
          dataFacts: openaiResult.dataFacts,
          redFlags: openaiResult.redFlags,
          greenFlags: openaiResult.greenFlags,
          analysisConfidence: openaiResult.analysisConfidence,
          errors: errors.length > 0 ? errors : undefined,
        };
      } catch (openaiError) {
        console.error('OpenAI analysis failed, trying fallback:', openaiError);
        errors.push('OpenAI analysis failed, using fallback method');
        // Fall through to next method
      }
    }
    
    // Try Bedrock if enabled
    if (USE_BEDROCK) {
      console.log('Using Amazon Bedrock for analysis...');
      try {
        const bedrockResult = await analyzeWithBedrock(text);
        return {
          dataFacts: bedrockResult.dataFacts,
          redFlags: bedrockResult.redFlags,
          greenFlags: bedrockResult.greenFlags,
          analysisConfidence: bedrockResult.analysisConfidence,
          errors: errors.length > 0 ? errors : undefined,
        };
      } catch (bedrockError) {
        console.error('Bedrock analysis failed, falling back to pattern matching:', bedrockError);
        errors.push('Bedrock analysis failed, using fallback method');
        // Fall through to pattern matching
      }
    }
    
    // Pattern matching fallback
    console.log('Using pattern matching for analysis...');
    const entities = recognizeEntities(text);
    const { dataFacts, redFlags, greenFlags } = classifyFlags(entities, text);
    const analysisConfidence = calculateConfidence(dataFacts);
    
    return {
      dataFacts,
      redFlags,
      greenFlags,
      analysisConfidence,
      errors: errors.length > 0 ? errors : undefined,
    };
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Unknown error');
    
    // Return partial results if available
    return {
      dataFacts: [],
      redFlags: [],
      greenFlags: [],
      analysisConfidence: 0,
      errors,
    };
  }
}

function calculateConfidence(dataFacts: DataFact[]): number {
  if (dataFacts.length === 0) return 0;
  
  const avgConfidence = dataFacts.reduce((sum, fact) => sum + fact.confidence, 0) / dataFacts.length;
  return Math.round(avgConfidence * 100) / 100;
}
