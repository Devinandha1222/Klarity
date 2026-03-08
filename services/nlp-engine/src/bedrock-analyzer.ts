import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { DataFact, RedFlag, GreenFlag } from '@klarity/types';
import { v4 as uuidv4 } from 'uuid';

// Initialize Bedrock client
const bedrockClient = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
});

interface BedrockAnalysisResult {
  dataFacts: DataFact[];
  redFlags: RedFlag[];
  greenFlags: GreenFlag[];
  analysisConfidence: number;
}

export async function analyzeWithBedrock(policyText: string): Promise<BedrockAnalysisResult> {
  const prompt = `You are a privacy policy analyzer. Analyze the following privacy policy and extract structured information.

Privacy Policy Text:
${policyText.substring(0, 100000)} // Limit to 100k chars

Please provide a JSON response with the following structure:
{
  "dataCollection": [
    "specific data type 1",
    "specific data type 2"
  ],
  "dataSharing": [
    "specific sharing practice 1",
    "specific sharing practice 2"
  ],
  "dataRetention": [
    "retention period or practice"
  ],
  "redFlags": [
    {
      "description": "concerning practice",
      "severity": "high|medium|low",
      "impact": "explanation of impact"
    }
  ],
  "greenFlags": [
    {
      "description": "positive practice",
      "benefit": "explanation of benefit"
    }
  ],
  "securityMeasures": [
    "security practice 1"
  ]
}

Focus on:
1. Specific data types collected (name, email, phone, IP address, location, etc.)
2. Who data is shared with (third parties, advertisers, partners, etc.)
3. How long data is retained
4. Red flags (data selling, long retention, unclear practices)
5. Green flags (encryption, user rights, transparency)

Be specific and concise. Extract only factual information from the policy.`;

  try {
    // Try multiple model IDs in order of preference
    const modelIds = [
      'us.anthropic.claude-3-5-sonnet-20241022-v2:0', // Latest Claude 3.5 Sonnet
      'anthropic.claude-3-5-sonnet-20241022-v2:0',    // Alternative format
      'us.anthropic.claude-3-5-haiku-20241022-v1:0',  // Haiku (faster/cheaper)
      'anthropic.claude-3-5-haiku-20241022-v1:0',     // Alternative format
      process.env.BEDROCK_MODEL_ID,                    // User-specified model
    ].filter(Boolean); // Remove undefined values
    
    let lastError: any;
    
    for (const modelId of modelIds) {
      try {
        console.log(`Trying Bedrock model: ${modelId}`);
        
        const command = new InvokeModelCommand({
          modelId,
          contentType: 'application/json',
          accept: 'application/json',
          body: JSON.stringify({
            anthropic_version: 'bedrock-2023-05-31',
            max_tokens: 4096,
            messages: [
              {
                role: 'user',
                content: prompt,
              },
            ],
            temperature: 0.3, // Lower temperature for more consistent extraction
          }),
        });

        const response = await bedrockClient.send(command);
        const responseBody = JSON.parse(new TextDecoder().decode(response.body));
        
        console.log(`✓ Bedrock model ${modelId} succeeded`);
        
        // Extract the JSON from Claude's response
        const content = responseBody.content[0].text;
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        
        if (!jsonMatch) {
          throw new Error('Failed to extract JSON from Bedrock response');
        }
        
        const analysis = JSON.parse(jsonMatch[0]);
        
        // Convert to our data structure
        return convertBedrockResponse(analysis);
        
      } catch (error: any) {
        lastError = error;
        console.log(`✗ Model ${modelId} failed: ${error.message}`);
        
        // If it's a ResourceNotFoundException, try next model
        if (error.name === 'ResourceNotFoundException') {
          continue;
        }
        
        // For other errors, throw immediately
        throw error;
      }
    }
    
    // If all models failed, throw the last error
    throw new Error(`All Bedrock models failed. Last error: ${lastError?.message || 'Unknown'}. You may need to enable model access in the Bedrock console.`);
    
  } catch (error) {
    console.error('Bedrock analysis error:', error);
    throw error;
  }
}

function convertBedrockResponse(analysis: any): BedrockAnalysisResult {
  const dataFacts: DataFact[] = [];
  const redFlags: RedFlag[] = [];
  const greenFlags: GreenFlag[] = [];
  
  // Convert data collection
  if (analysis.dataCollection && Array.isArray(analysis.dataCollection)) {
    analysis.dataCollection.forEach((item: string) => {
      dataFacts.push({
        category: 'collection',
        description: `Collects ${item.toLowerCase()}`,
        severity: 'medium',
        confidence: 0.9,
      });
    });
  }
  
  // Convert data sharing
  if (analysis.dataSharing && Array.isArray(analysis.dataSharing)) {
    analysis.dataSharing.forEach((item: string) => {
      dataFacts.push({
        category: 'data_sharing',
        description: item,
        severity: 'high',
        confidence: 0.9,
      });
    });
  }
  
  // Convert data retention
  if (analysis.dataRetention && Array.isArray(analysis.dataRetention)) {
    analysis.dataRetention.forEach((item: string) => {
      dataFacts.push({
        category: 'retention',
        description: item,
        severity: determineRetentionSeverity(item),
        confidence: 0.85,
      });
    });
  }
  
  // Convert security measures
  if (analysis.securityMeasures && Array.isArray(analysis.securityMeasures)) {
    analysis.securityMeasures.forEach((item: string) => {
      dataFacts.push({
        category: 'security',
        description: item,
        severity: 'low',
        confidence: 0.9,
      });
    });
  }
  
  // Convert red flags
  if (analysis.redFlags && Array.isArray(analysis.redFlags)) {
    analysis.redFlags.forEach((flag: any) => {
      redFlags.push({
        id: uuidv4(),
        description: flag.description || flag,
        severity: flag.severity || 'medium',
        impact: flag.impact || 'May affect your privacy',
      });
    });
  }
  
  // Convert green flags
  if (analysis.greenFlags && Array.isArray(analysis.greenFlags)) {
    analysis.greenFlags.forEach((flag: any) => {
      greenFlags.push({
        id: uuidv4(),
        description: flag.description || flag,
        benefit: flag.benefit || 'Protects your privacy',
      });
    });
  }
  
  // Calculate overall confidence
  const analysisConfidence = 0.9; // Bedrock provides high confidence
  
  return {
    dataFacts,
    redFlags,
    greenFlags,
    analysisConfidence,
  };
}

function determineRetentionSeverity(retention: string): 'low' | 'medium' | 'high' {
  const lower = retention.toLowerCase();
  
  if (lower.includes('indefinite') || lower.includes('permanent')) {
    return 'high';
  }
  
  const yearsMatch = lower.match(/(\d+)\s*years?/);
  if (yearsMatch) {
    const years = parseInt(yearsMatch[1]);
    if (years > 5) return 'high';
    if (years > 2) return 'medium';
  }
  
  return 'low';
}
