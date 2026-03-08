# What is Klarity?

Klarity is a **complete privacy management ecosystem** with three main components:

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    YOU (The User)                            │
└────────────┬────────────────────────┬────────────────────────┘
             │                        │
             │                        │
    ┌────────▼─────────┐    ┌────────▼──────────┐
    │  Browser         │    │  Web Dashboard    │
    │  Extension       │    │  (localhost:3004) │
    │  (Chrome)        │    │                   │
    │                  │    │  • Manage personas│
    │  • Auto-detect   │    │  • View services  │
    │  • Show scores   │    │  • Bulk actions   │
    │  • Inject GPC    │    │  • Privacy audit  │
    └────────┬─────────┘    └────────┬──────────┘
             │                       │
             └───────────┬───────────┘
                         │
                ┌────────▼────────┐
                │   API Gateway   │
                │ (localhost:3000)│
                │                 │
                │ • Auth          │
                │ • Rate Limit    │
                │ • Webhooks      │
                └────────┬────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
   ┌────▼─────┐   ┌─────▼──────┐   ┌────▼──────┐
   │   NLP    │   │   Label    │   │  Consent  │
   │  Engine  │   │ Generation │   │   Vault   │
   │  :3001   │   │   :3002    │   │   :3003   │
   │          │   │            │   │           │
   │ Analyze  │   │ Create     │   │ Store     │
   │ policies │   │ labels     │   │ personas  │
   └──────────┘   └────────────┘   └───────────┘
```

---

## 1️⃣ Browser Extension (Chrome)

**What it is**: A Chrome extension that runs in your browser

**What it does**:
- 🔍 Automatically detects privacy policy links on websites
- 📊 Analyzes policies in real-time (sends to backend)
- 🎯 Shows privacy score overlay (1-100) on the page
- 🚦 Color-coded indicators (green/yellow/red)
- 🛡️ Injects Global Privacy Control headers
- ⚠️ Alerts you when sites conflict with your preferences

**Status**: ✅ Built (needs to be loaded in Chrome)
**Location**: `apps/extension/dist/`

**Example**: When you visit facebook.com, the extension:
1. Finds the privacy policy link
2. Sends it to the backend for analysis
3. Shows a popup: "Privacy Score: 45/100 ⚠️"

---

## 2️⃣ Web Dashboard (Next.js App)

**What it is**: A web application you access in your browser

**URL**: http://localhost:3004

**What it does**:
- 👤 Create and manage "Privacy Personas" (e.g., "The Ghost", "The Contributor")
- 🔗 View all connected services
- 🗑️ Bulk delete data across multiple services
- 📋 Track privacy action status
- ⚙️ Configure privacy preferences

**Status**: ✅ Running
**Technology**: Next.js + React + Tailwind CSS

**Example**: You can create a persona called "The Ghost" with:
- Data Sharing: Strict
- Tracking: None
- Third-party sharing: Blocked

---

## 3️⃣ Backend Services (Microservices)

**What they are**: Four Node.js services that do the heavy lifting

### API Gateway (Port 3000)
- Routes all requests
- Handles authentication (JWT tokens)
- Rate limiting (prevents abuse)
- Webhook notifications

### NLP Engine (Port 3001)
- Reads privacy policies (HTML, PDF, text)
- Extracts key information using pattern matching
- Identifies red flags (data selling, long retention)
- Identifies green flags (encryption, user rights)

### Label Generation (Port 3002)
- Calculates privacy score (1-100)
- Creates visual elements (colors, icons, badges)
- Builds structured label (like nutrition label)

### Consent Vault (Port 3003)
- Stores your privacy personas (encrypted)
- Manages custom rules
- Generates consent responses
- Applies Global Privacy Control

**Status**: ✅ All Running

---

## 🎯 How They Work Together

### Scenario: You visit a new website

1. **Browser Extension** detects privacy policy link
2. **Extension** sends policy URL to **API Gateway**
3. **API Gateway** forwards to **NLP Engine**
4. **NLP Engine** analyzes policy, extracts facts
5. **Label Generation** creates privacy score and label
6. **Extension** shows overlay with score on the page
7. **Consent Vault** checks your persona preferences
8. If conflict detected, **Extension** shows warning
9. **Extension** injects GPC headers based on your persona

### Scenario: You want to delete data from 10 services

1. Open **Web Dashboard** at http://localhost:3004
2. Go to "Connected Services" tab
3. Select 10 services with checkboxes
4. Click "Delete Data" button
5. **API Gateway** processes bulk action
6. **Consent Vault** generates deletion requests
7. Dashboard shows status (completed/pending/manual)

---

## 🔐 Privacy Features

### Zero-Knowledge Encryption
- Your preferences are encrypted on your device
- Server cannot read your settings
- Uses Argon2id + XSalsa20-Poly1305

### Global Privacy Control (GPC)
- Automatically sends "do not sell my data" signal
- Recognized by GDPR/CCPA compliant sites
- Injected via HTTP headers

### Privacy Personas
- Create multiple profiles for different browsing modes
- "The Ghost": Maximum privacy
- "The Contributor": Balanced approach
- Custom rules per domain

---

## 📊 What Makes It Different?

**Traditional Privacy Tools**:
- Just block trackers
- No policy analysis
- Manual configuration per site

**Klarity**:
- ✅ Analyzes actual privacy policies
- ✅ Shows easy-to-understand scores
- ✅ Centralized preference management
- ✅ Automated consent application
- ✅ Bulk privacy actions
- ✅ Real-time conflict detection

---

## 🚀 Current Status

| Component | Status | Notes |
|-----------|--------|-------|
| Backend Services | ✅ Running | All 4 services operational |
| API Gateway | ✅ Running | Port 3000 |
| Web Dashboard | ✅ Running | Port 3004 |
| Browser Extension | ✅ Built | Needs Chrome installation |
| Database | ⏳ In-memory | PostgreSQL integration pending |
| Tests | ⏳ Pending | Unit + property tests to be added |

---

## 🎓 Summary

**Klarity is NOT just an extension** - it's a complete privacy management platform:

- **Extension** = Your eyes and hands while browsing
- **Dashboard** = Your control center for managing everything
- **Backend** = The brain that analyzes and processes

Think of it like:
- Extension = The car dashboard
- Web Dashboard = The garage/workshop
- Backend = The engine

All three work together to give you complete privacy control!
