import { LabelGenerationRequest, PrivacyNutritionLabel, LabelSection, ColorCode } from '@klarity/types';
import { calculateScore } from './scoring';
import { generateVisualElements } from './visual-elements';

export function generateLabel(request: LabelGenerationRequest): PrivacyNutritionLabel {
  const { dataFacts, redFlags, greenFlags, domain } = request;
  
  // Calculate privacy score
  const privacyScore = calculateScore(dataFacts, redFlags, greenFlags);
  
  // Build label sections
  const sections = {
    dataCollection: buildDataCollectionSection(dataFacts),
    dataSharing: buildDataSharingSection(dataFacts, redFlags),
    dataRetention: buildDataRetentionSection(dataFacts),
    userRights: buildUserRightsSection(greenFlags),
  };
  
  // Generate visual elements
  const visualElements = generateVisualElements(privacyScore, redFlags, greenFlags);
  
  return {
    domain,
    privacyScore,
    sections,
    visualElements,
    generatedAt: new Date(),
  };
}

function buildDataCollectionSection(dataFacts: LabelGenerationRequest['dataFacts']): LabelSection {
  const collectionFacts = dataFacts.filter(f => f.category === 'collection');
  const items = collectionFacts.map(f => f.description);
  const severity = collectionFacts.length > 5 ? 'high' : collectionFacts.length > 2 ? 'medium' : 'low';
  
  return {
    title: 'Data Collection',
    items: items.length > 0 ? items : ['No specific data collection mentioned'],
    severity,
  };
}

function buildDataSharingSection(
  dataFacts: LabelGenerationRequest['dataFacts'],
  redFlags: LabelGenerationRequest['redFlags']
): LabelSection {
  const sharingFacts = dataFacts.filter(f => f.category === 'data_sharing');
  const sharingRedFlags = redFlags.filter(f => f.description.toLowerCase().includes('shar'));
  
  const items = [
    ...sharingFacts.map(f => f.description),
    ...sharingRedFlags.map(f => f.description),
  ];
  
  const severity = sharingRedFlags.length > 0 ? 'high' : sharingFacts.length > 0 ? 'medium' : 'low';
  
  return {
    title: 'Data Sharing',
    items: items.length > 0 ? items : ['No third-party sharing mentioned'],
    severity,
  };
}

function buildDataRetentionSection(dataFacts: LabelGenerationRequest['dataFacts']): LabelSection {
  const retentionFacts = dataFacts.filter(f => f.category === 'retention');
  const items = retentionFacts.map(f => f.description);
  
  const highSeverityCount = retentionFacts.filter(f => f.severity === 'high').length;
  const severity = highSeverityCount > 0 ? 'high' : retentionFacts.length > 0 ? 'medium' : 'low';
  
  return {
    title: 'Data Retention',
    items: items.length > 0 ? items : ['Retention period not specified'],
    severity,
  };
}

function buildUserRightsSection(greenFlags: LabelGenerationRequest['greenFlags']): LabelSection {
  const rightFlags = greenFlags.filter(f => f.description.toLowerCase().includes('right'));
  const items = rightFlags.map(f => f.description);
  
  const severity = items.length > 3 ? 'low' : items.length > 1 ? 'medium' : 'high';
  
  return {
    title: 'Your Rights',
    items: items.length > 0 ? items : ['User rights not clearly specified'],
    severity,
  };
}
