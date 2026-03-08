// Content script - runs on every page
import { detectPrivacyPolicy } from './utils/policy-detector';
import { showPrivacyLabel } from './ui/overlay';

let analysisInProgress = false;

// Detect privacy policy on page load
async function init() {
  if (analysisInProgress) return;
  
  try {
    analysisInProgress = true;
    
    // Detect privacy policy link
    const policyUrl = detectPrivacyPolicy();
    
    if (policyUrl) {
      console.log('[Klarity] Privacy policy detected:', policyUrl);
      
      // Request analysis from background script
      chrome.runtime.sendMessage({
        type: 'ANALYZE_POLICY',
        payload: { policyUrl, domain: window.location.hostname }
      }, (response) => {
        if (response?.label) {
          // Show privacy label overlay
          showPrivacyLabel(response.label);
        }
      });
    }
  } catch (error) {
    console.error('[Klarity] Error in content script:', error);
  } finally {
    analysisInProgress = false;
  }
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SHOW_LABEL') {
    showPrivacyLabel(message.payload);
    sendResponse({ success: true });
  }
  return true;
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
