// Background service worker
import { analyzePolicy } from './api/client';
import { getStoredPreferences, applyGlobalPrivacyControl } from './utils/preferences';

const API_BASE_URL = 'http://localhost:3001/api/v1';

// Cache for analyzed policies
const policyCache = new Map<string, any>();

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'ANALYZE_POLICY') {
    handlePolicyAnalysis(message.payload, sender.tab?.id)
      .then(result => sendResponse(result))
      .catch(error => sendResponse({ error: error.message }));
    return true; // Keep channel open for async response
  }
  
  if (message.type === 'GET_PREFERENCES') {
    getStoredPreferences()
      .then(prefs => sendResponse(prefs))
      .catch(error => sendResponse({ error: error.message }));
    return true;
  }
});

async function handlePolicyAnalysis(payload: { policyUrl: string; domain: string }, tabId?: number) {
  const { policyUrl, domain } = payload;
  
  // Check cache first
  if (policyCache.has(domain)) {
    return policyCache.get(domain);
  }
  
  try {
    // Analyze policy
    const analysisResponse = await analyzePolicy(policyUrl);
    
    // Generate label
    const labelResponse = await fetch(`${API_BASE_URL}/generate-label`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dataFacts: analysisResponse.dataFacts,
        redFlags: analysisResponse.redFlags,
        greenFlags: analysisResponse.greenFlags,
        domain,
      }),
    });
    
    const label = await labelResponse.json();
    
    // Cache result
    policyCache.set(domain, { label, analysis: analysisResponse });
    
    // Check for conflicts with user preferences
    const preferences = await getStoredPreferences();
    const conflicts = checkPrivacyConflicts(label, preferences);
    
    if (conflicts.length > 0 && tabId) {
      // Send conflict alert to content script
      chrome.tabs.sendMessage(tabId, {
        type: 'PRIVACY_CONFLICT',
        payload: { conflicts, label },
      });
    }
    
    return { label, conflicts };
  } catch (error) {
    console.error('[Klarity] Analysis error:', error);
    throw error;
  }
}

function checkPrivacyConflicts(label: any, preferences: any): string[] {
  const conflicts: string[] = [];
  
  if (!preferences) return conflicts;
  
  // Check if privacy score is below user's threshold
  if (label.privacyScore < 50 && preferences.strictMode) {
    conflicts.push('Privacy score is below your threshold');
  }
  
  // Check for third-party sharing
  if (label.sections.dataSharing.severity === 'high' && preferences.blockThirdParty) {
    conflicts.push('Site shares data with third parties');
  }
  
  return conflicts;
}

// Inject Global Privacy Control headers
chrome.declarativeNetRequest.updateDynamicRules({
  removeRuleIds: [1],
  addRules: [{
    id: 1,
    priority: 1,
    action: {
      type: 'modifyHeaders' as any,
      requestHeaders: [
        { header: 'Sec-GPC', operation: 'set' as any, value: '1' },
        { header: 'DNT', operation: 'set' as any, value: '1' },
      ],
    },
    condition: {
      urlFilter: '*',
      resourceTypes: ['main_frame' as any, 'sub_frame' as any],
    },
  }],
});

console.log('[Klarity] Background service worker initialized');
