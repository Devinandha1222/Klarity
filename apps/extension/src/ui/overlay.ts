// Creates and shows the privacy label overlay
export function showPrivacyLabel(label: any): void {
  // Remove existing overlay if present
  const existing = document.getElementById('klarity-overlay');
  if (existing) {
    existing.remove();
  }
  
  // Create overlay container
  const overlay = document.createElement('div');
  overlay.id = 'klarity-overlay';
  overlay.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    width: 360px;
    max-height: 90vh;
    background: white;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    padding: 20px;
    z-index: 999999;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    animation: slideIn 0.3s ease-out;
    overflow-y: auto;
  `;
  
  // Add animation keyframes
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `;
  document.head.appendChild(style);
  
  // Build overlay content
  overlay.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <h3 style="margin: 0; font-size: 18px; font-weight: 600;">Privacy Score</h3>
      <button id="klarity-close" style="background: none; border: none; font-size: 24px; cursor: pointer; padding: 0; color: #666;">&times;</button>
    </div>
    
    <div style="text-align: center; margin-bottom: 20px;">
      <div style="
        width: 80px;
        height: 80px;
        border-radius: 50%;
        background: ${getScoreColor(label.privacyScore)};
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 32px;
        font-weight: bold;
        color: white;
      ">
        ${label.privacyScore}
      </div>
      <p style="margin: 8px 0 0 0; color: #666; font-size: 14px;">${getScoreLabel(label.privacyScore)}</p>
    </div>
    
    <div style="margin-bottom: 16px;">
      <h4 style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600; color: #333;">📊 Data Collection</h4>
      ${label.sections.dataCollection.items.length > 0 ? `
        <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #666; line-height: 1.6;">
          ${label.sections.dataCollection.items.map((item: string) => `<li>${item}</li>`).join('')}
        </ul>
      ` : '<p style="margin: 0; font-size: 13px; color: #999;">No data collection mentioned</p>'}
    </div>
    
    <div style="margin-bottom: 16px;">
      <h4 style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600; color: #333;">🔗 Data Sharing</h4>
      ${label.sections.dataSharing.items.length > 0 ? `
        <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #666; line-height: 1.6;">
          ${label.sections.dataSharing.items.map((item: string) => `<li>${item}</li>`).join('')}
        </ul>
      ` : '<p style="margin: 0; font-size: 13px; color: #999;">No third-party sharing mentioned</p>'}
    </div>
    
    <div style="margin-bottom: 16px;">
      <h4 style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600; color: #333;">⏱️ Data Retention</h4>
      ${label.sections.dataRetention.items.length > 0 ? `
        <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #666; line-height: 1.6;">
          ${label.sections.dataRetention.items.map((item: string) => `<li>${item}</li>`).join('')}
        </ul>
      ` : '<p style="margin: 0; font-size: 13px; color: #999;">Retention period not specified</p>'}
    </div>
    
    ${label.visualElements.warningBadges.length > 0 ? `
      <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; border-radius: 4px; margin-top: 16px;">
        <strong style="font-size: 13px;">⚠️ Warnings:</strong>
        <ul style="margin: 8px 0 0 0; padding-left: 20px; font-size: 12px;">
          ${label.visualElements.warningBadges.map((badge: string) => `<li>${badge}</li>`).join('')}
        </ul>
      </div>
    ` : ''}
    
    <button id="klarity-details" style="
      width: 100%;
      margin-top: 16px;
      padding: 10px;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
    ">
      View Full Report
    </button>
  `;
  
  document.body.appendChild(overlay);
  
  // Add event listeners
  document.getElementById('klarity-close')?.addEventListener('click', () => {
    overlay.remove();
  });
  
  document.getElementById('klarity-details')?.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'OPEN_DASHBOARD', payload: label });
  });
  
  // Auto-hide after 10 minutes
  setTimeout(() => {
    if (overlay.parentElement) {
      overlay.style.opacity = '0';
      overlay.style.transition = 'opacity 0.3s';
      setTimeout(() => overlay.remove(), 300);
    }
  }, 600000); // 10 minutes = 600,000 milliseconds
}

function getScoreColor(score: number): string {
  if (score >= 70) return '#28a745';
  if (score >= 40) return '#ffc107';
  return '#dc3545';
}

function getScoreLabel(score: number): string {
  if (score >= 70) return 'Good Privacy';
  if (score >= 40) return 'Fair Privacy';
  return 'Poor Privacy';
}
