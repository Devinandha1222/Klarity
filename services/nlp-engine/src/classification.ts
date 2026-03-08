import { DataFact, RedFlag, GreenFlag } from '@klarity/types';
import { PrivacyEntity } from './entity-recognition';
import { v4 as uuidv4 } from 'uuid';

interface ClassificationResult {
  dataFacts: DataFact[];
  redFlags: RedFlag[];
  greenFlags: GreenFlag[];
}

// Specific data types to extract
const DATA_TYPES = [
  'name', 'email address', 'phone number', 'IP address', 'location data',
  'device information', 'browsing history', 'cookies', 'geolocation',
  'date of birth', 'gender', 'marital status', 'employment details',
  'education details', 'CV', 'photograph', 'video recording', 'audio recording',
  'social media posts', 'correspondence', 'account number', 'certificate number',
  'license number', 'vehicle details', 'biometric data', 'health information',
  'financial information', 'payment information', 'credit card details',
  'bank account details', 'transaction history', 'purchase history',
  'search history', 'website usage', 'app usage', 'device ID',
  'advertising ID', 'MAC address', 'IMEI number', 'mobile network carrier'
];

export function classifyFlags(entities: PrivacyEntity[], fullText: string): ClassificationResult {
  const dataFacts: DataFact[] = [];
  const redFlags: RedFlag[] = [];
  const greenFlags: GreenFlag[] = [];
  
  // Extract specific data collection types
  const collectedDataTypes = extractDataTypes(fullText);
  collectedDataTypes.forEach(dataType => {
    dataFacts.push({
      category: 'collection',
      description: `Collects ${dataType}`,
      severity: 'medium',
      confidence: 0.85,
    });
  });
  
  // Extract data sharing practices
  const sharingPractices = extractSharingPractices(fullText);
  sharingPractices.forEach(practice => {
    dataFacts.push({
      category: 'data_sharing',
      description: practice,
      severity: 'high',
      confidence: 0.9,
    });
    
    redFlags.push({
      id: uuidv4(),
      description: practice,
      severity: 'high',
      impact: 'Your data may be shared with third parties',
    });
  });
  
  // Process entities
  for (const entity of entities) {
    switch (entity.type) {
      case 'third_party':
        const sharingDesc = `Shares data with third parties`;
        if (!dataFacts.some(f => f.description === sharingDesc)) {
          redFlags.push({
            id: uuidv4(),
            description: sharingDesc,
            severity: 'high',
            impact: 'Your data may be shared with external parties',
          });
          dataFacts.push({
            category: 'data_sharing',
            description: sharingDesc,
            severity: 'high',
            confidence: entity.confidence,
          });
        }
        break;
        
      case 'security':
        if (entity.value.toLowerCase().includes('encrypt')) {
          greenFlags.push({
            id: uuidv4(),
            description: 'Uses encryption to protect data',
            benefit: 'Your data is encrypted for security',
          });
        }
        dataFacts.push({
          category: 'security',
          description: `Security measure: ${entity.value}`,
          severity: 'low',
          confidence: entity.confidence,
        });
        break;
        
      case 'retention':
        const severity = classifyRetentionSeverity(entity.value);
        const retentionDesc = `Data retained: ${entity.value}`;
        dataFacts.push({
          category: 'retention',
          description: retentionDesc,
          severity,
          confidence: entity.confidence,
        });
        
        if (severity === 'high') {
          redFlags.push({
            id: uuidv4(),
            description: `Long data retention period`,
            severity: 'medium',
            impact: 'Your data may be stored for extended periods',
          });
        }
        break;
        
      case 'user_right':
        greenFlags.push({
          id: uuidv4(),
          description: `User right: ${entity.value}`,
          benefit: 'You have control over your data',
        });
        break;
    }
  }
  
  return { dataFacts, redFlags, greenFlags };
}

function extractDataTypes(text: string): string[] {
  const found = new Set<string>();
  const lowerText = text.toLowerCase();
  
  DATA_TYPES.forEach(dataType => {
    // Check for exact matches or variations
    const patterns = [
      new RegExp(`\\b${dataType}\\b`, 'i'),
      new RegExp(`\\b${dataType}s\\b`, 'i'), // plural
      new RegExp(`your ${dataType}`, 'i'),
    ];
    
    if (patterns.some(pattern => pattern.test(lowerText))) {
      found.add(dataType);
    }
  });
  
  return Array.from(found);
}

function extractSharingPractices(text: string): string[] {
  const practices: string[] = [];
  const lowerText = text.toLowerCase();
  
  const sharingPatterns = [
    { pattern: /share.*with.*third[\s-]?part/i, desc: 'Shares data with third parties' },
    { pattern: /disclose.*to.*third[\s-]?part/i, desc: 'Discloses data to third parties' },
    { pattern: /sell.*to.*advertiser/i, desc: 'Sells data to advertisers' },
    { pattern: /transfer.*to.*affiliate/i, desc: 'Transfers data to affiliates' },
    { pattern: /share.*with.*partner/i, desc: 'Shares data with partners' },
    { pattern: /provide.*to.*service provider/i, desc: 'Provides data to service providers' },
    { pattern: /share.*with.*deloitte network/i, desc: 'Shares data within corporate network' },
    { pattern: /marketing.*third[\s-]?part/i, desc: 'Shares data for marketing purposes' },
    { pattern: /analytics.*partner/i, desc: 'Shares data with analytics partners' },
  ];
  
  sharingPatterns.forEach(({ pattern, desc }) => {
    if (pattern.test(lowerText) && !practices.includes(desc)) {
      practices.push(desc);
    }
  });
  
  return practices;
}

function classifyRetentionSeverity(retentionText: string): 'low' | 'medium' | 'high' {
  const text = retentionText.toLowerCase();
  
  if (text.includes('indefinitely') || text.includes('permanently')) {
    return 'high';
  }
  
  const yearsMatch = text.match(/(\d+)\s+years?/);
  if (yearsMatch) {
    const years = parseInt(yearsMatch[1]);
    if (years > 5) return 'high';
    if (years > 2) return 'medium';
  }
  
  return 'low';
}
