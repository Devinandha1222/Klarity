# Testing the Klarity Extension

## Current Status

✅ Extension builds successfully (no TypeScript errors)
✅ All source files are valid
✅ Manifest.json is properly configured
✅ Icons are generated

## Potential Issues & Solutions

### Issue 1: Services Not Running

The extension expects the API Gateway to be running at `http://localhost:3000`.

**Solution:**
```bash
# Make sure all services are running
cd klarity
npm run dev
```

This should start:
- API Gateway: http://localhost:3000
- NLP Engine: http://localhost:3001
- Label Generation: http://localhost:3002
- Consent Vault: http://localhost:3003

### Issue 2: CORS Errors

If you see CORS errors in the browser console, the API Gateway needs to allow extension requests.

**Solution:** Update API Gateway CORS settings:

```typescript
// klarity/services/api-gateway/src/index.ts
app.use(cors({
  origin: ['chrome-extension://*', 'http://localhost:*'],
  credentials: true
}));
```

### Issue 3: Extension Not Loading

**Solution:**
1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (top right)
3. Click "Remove" on old Klarity extension (if present)
4. Click "Load unpacked"
5. Select `klarity/apps/extension/dist` folder
6. Check for any errors in the extension details

### Issue 4: No Privacy Policy Detected

The extension looks for privacy policy links on the page.

**Test on these sites:**
- https://www.google.com (has privacy link in footer)
- https://www.facebook.com (has privacy link)
- https://www.deloitte.com (has privacy link)

### Issue 5: API Connection Failed

If the extension can't connect to the