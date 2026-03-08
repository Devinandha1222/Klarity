# Installing Klarity Browser Extension

## ✅ Extension Built Successfully!

The extension files are in: `klarity/apps/extension/dist/`

## How to Install in Chrome:

1. **Open Chrome Extensions Page**
   - Type in address bar: `chrome://extensions/`
   - Or: Menu (⋮) → Extensions → Manage Extensions

2. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

3. **Load the Extension**
   - Click "Load unpacked" button
   - Navigate to: `C:\Users\lenovo\OneDrive\Desktop\ai_for_bharat\klarity\apps\extension\dist`
   - Click "Select Folder"

4. **Verify Installation**
   - You should see "Klarity Privacy Assistant" in your extensions list
   - The extension icon should appear in your Chrome toolbar

## How It Works:

Once installed, the extension will:

1. **Automatically detect privacy policies** on websites you visit
2. **Analyze them** using the backend services (must be running)
3. **Show a privacy score overlay** in the top-right corner of the page
4. **Inject Global Privacy Control headers** based on your preferences
5. **Alert you** if a site's practices conflict with your privacy preferences

## Requirements:

⚠️ **Backend services must be running** for the extension to work:
- API Gateway: http://localhost:3000
- NLP Engine: http://localhost:3001
- Label Generation: http://localhost:3002
- Consent Vault: http://localhost:3003

Check if services are running by visiting: http://localhost:3000/health

## Testing the Extension:

1. Visit any website with a privacy policy (e.g., google.com, facebook.com)
2. The extension will automatically detect the privacy policy link
3. Within 3 seconds, you'll see a privacy score overlay appear
4. The overlay shows:
   - Privacy score (1-100)
   - Color code (green/yellow/red)
   - Data collection practices
   - Data sharing information
   - Warning badges for red flags

## Troubleshooting:

**Extension not working?**
- Make sure backend services are running (check http://localhost:3000/health)
- Check the browser console (F12) for error messages
- Look at the extension's background page: chrome://extensions → Klarity → "service worker"

**No privacy label appearing?**
- The website might not have a detectable privacy policy link
- Check if the policy link contains words like "privacy", "policy", "data protection"

**API errors?**
- Verify the API Gateway is accessible at http://localhost:3000
- Check CORS settings if you see cross-origin errors

## Uninstalling:

1. Go to `chrome://extensions/`
2. Find "Klarity Privacy Assistant"
3. Click "Remove"

---

**Note**: This is a development build. For production use, you would need to:
- Package the extension as a .crx file
- Submit to Chrome Web Store
- Configure production API endpoints
