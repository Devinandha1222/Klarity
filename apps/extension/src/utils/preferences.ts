// Manages user preferences stored in extension storage
export async function getStoredPreferences(): Promise<any> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['preferences'], (result) => {
      resolve(result.preferences || null);
    });
  });
}

export async function savePreferences(preferences: any): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.sync.set({ preferences }, () => {
      resolve();
    });
  });
}

export async function applyGlobalPrivacyControl(enabled: boolean): Promise<void> {
  // This is handled by declarativeNetRequest in background.ts
  await savePreferences({ 
    ...(await getStoredPreferences()),
    globalPrivacyControl: enabled 
  });
}
