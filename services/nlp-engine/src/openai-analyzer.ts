import OpenAI from 'openai';
import { DataFact, RedFlag, GreenFlag } from '@klarity/types';
import { v4 as uuidv4 } from 'uuid';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

interface OpenAIAnalysisResult {
  dataFacts: DataFact[];
  redFlags: RedFlag[];
  greenFlags: GreenFlag[];
  analysisConfidence: number;
}

export async function analyzeWithOpenAI(policyText: string): Promise<OpenAIAnalysisResult> {
  const prompt = `You are a privacy policy analyzer. Analyze the following privacy policy and extract structured information.

Privacy Policy Text:
${policyText.substring(0, 50000)}

Please provide a JSON response with the following structure:
{
  "dataCollection": ["specific data type 1", "specific data type 2"],
  "dataSharing": ["specific sharing practice 1", "specific sharing practice 2"],
  "dataRetention": ["retention period or practice"],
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
  "securityMeasures": ["security practice 1"]
}

Focus on:
1. Specific data types collected (name, email, phone, IP address, location, etc.)
2. Who data is shared with (third parties, advertisers, partners, etc.)
3. How long data is retained
4. Red flags (data selling, long retention, unclear practices)
5. Green flags (encryption, user rights, transparency)

Be specific and concise. Extract only factual information from the policy.`;

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a privacy policy analyzer that extracts structured information from privacy policies.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0].message.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    const analysis = JSON.parse(content);
    return convertOpenAIResponse(analysis);
  } catch (error) {
    console.error('OpenAI analysis error:', error);
    throw error;
  }
}

function convertOpenAIResponse(analysis: any): OpenAIAnalysisResult {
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

  return {
    dataFacts,
    redFlags,
    greenFlags,
    analysisConfidence: 0.9,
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
