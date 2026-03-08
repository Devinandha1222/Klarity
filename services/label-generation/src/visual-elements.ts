import { ColorCode, RedFlag, GreenFlag } from '@klarity/types';

interface VisualElements {
  colorCode: ColorCode;
  iconSet: string[];
  warningBadges: string[];
}

export function generateVisualElements(
  privacyScore: number,
  redFlags: RedFlag[],
  greenFlags: GreenFlag[]
): VisualElements {
  // Determine color code based on score
  const colorCode = getColorCode(privacyScore);
  
  // Generate icon set
  const iconSet = generateIconSet(redFlags, greenFlags);
  
  // Generate warning badges
  const warningBadges = generateWarningBadges(redFlags);
  
  return {
    colorCode,
    iconSet,
    warningBadges,
  };
}

function getColorCode(score: number): ColorCode {
  if (score >= 70) return 'green';
  if (score >= 40) return 'yellow';
  return 'red';
}

function generateIconSet(redFlags: RedFlag[], greenFlags: GreenFlag[]): string[] {
  const icons: string[] = [];
  
  // Add warning icons for red flags
  const highSeverityRedFlags = redFlags.filter(f => f.severity === 'high');
  if (highSeverityRedFlags.length > 0) {
    icons.push('warning-triangle');
  }
  
  // Add sharing icon if data sharing detected
  const sharingFlags = redFlags.filter(f => f.description.toLowerCase().includes('shar'));
  if (sharingFlags.length > 0) {
    icons.push('share-network');
  }
  
  // Add shield icon for security measures
  const securityFlags = greenFlags.filter(f => 
    f.description.toLowerCase().includes('encrypt') ||
    f.description.toLowerCase().includes('security')
  );
  if (securityFlags.length > 0) {
    icons.push('shield-check');
  }
  
  // Add user icon for user rights
  const rightsFlags = greenFlags.filter(f => f.description.toLowerCase().includes('right'));
  if (rightsFlags.length > 0) {
    icons.push('user-check');
  }
  
  return icons;
}

function generateWarningBadges(redFlags: RedFlag[]): string[] {
  const badges: string[] = [];
  
  for (const flag of redFlags) {
    if (flag.severity === 'high') {
      badges.push(`⚠️ ${flag.description}`);
    }
  }
  
  return badges;
}
