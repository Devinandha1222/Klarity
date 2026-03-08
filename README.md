# Klarity - Privacy-First Intermediary Service

Klarity transforms complex legal privacy policies into user-friendly visual labels while providing centralized consent management. The system uses NLP to analyze privacy policies and presents information through standardized "Privacy Nutrition Labels."

## Architecture

Klarity follows a microservices architecture with the following components:

- **API Gateway** (Port 3000): Routes requests, handles authentication, rate limiting, and webhooks
- **NLP Engine Service** (Port 3001): Analyzes privacy policies and extracts data facts
- **Label Generation Service** (Port 3002): Creates standardized privacy nutrition labels
- **Consent Vault Service** (Port 3003): Manages user preferences and privacy personas
- **Browser Extension**: Client-side interface for real-time privacy analysis (Chrome Manifest V3)
- **Kill Switch Dashboard** (Port 3004): Next.js web interface for managing privacy settings

## Project Structure

```
klarity/
├── packages/
│   ├── types/          # Shared TypeScript types and schemas
│   └── crypto/         # Encryption utilities for zero-knowledge architecture
├── services/
│   ├── nlp-engine/     # Privacy policy analysis service
│   ├── label-generation/ # Privacy label generation service
│   └── consent-vault/  # User preference management service
├── apps/
│   ├── extension/      # Browser extension (Chrome, Firefox, Safari)
│   └── dashboard/      # Kill Switch Dashboard (Next.js)
└── docker-compose.yml  # Local development environment
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- PostgreSQL 15+
- Redis 7+

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd klarity
```

2. Install dependencies:
```bash
npm install
```

3. Build all packages:
```bash
npm run build
```

4. Start services with Docker Compose:
```bash
docker-compose up -d
```

### Development

Run all services in development mode:
```bash
npm run dev
```

Run tests:
```bash
npm test
```

Run property-based tests:
```bash
npm run test:property
```

## API Endpoints

### API Gateway (Port 3000)

All public API endpoints are accessed through the API Gateway at `http://localhost:3000/api/v1`

**POST /api/v1/analyze-policy**
Analyzes a privacy policy and generates a label.

Request:
```json
{
  "policyUrl": "https://example.com/privacy",
  "format": "html"
}
```

Response:
```json
{
  "dataFacts": [...],
  "redFlags": [...],
  "greenFlags": [...],
  "analysisConfidence": 0.85
}
```

**POST /api/v1/generate-label**
Generates a privacy nutrition label from data facts.

**POST /api/v1/personas** (Authenticated)
Creates a new privacy persona.

**GET /api/v1/personas/:userId** (Authenticated)
Retrieves all personas for a user.

**POST /api/v1/consent**
Generates consent response for a domain based on user preferences.

**POST /api/v1/webhooks** (Authenticated)
Registers a webhook for privacy preference changes.

**GET /api/v1/webhooks** (Authenticated)
Lists all registered webhooks.

**DELETE /api/v1/webhooks/:webhookId** (Authenticated)
Deletes a webhook.

## Core Features

### 1. NLP-Driven Policy Analysis
- Extracts structured data from privacy policies (HTML, PDF, text)
- Identifies red flags (data sharing, long retention)
- Identifies green flags (encryption, user rights)
- Provides confidence scores for all extracted facts

### 2. Privacy Nutrition Labels
- Standardized visual format similar to food nutrition labels
- Privacy score (1-100)
- Color-coded indicators (green/yellow/red)
- Four main sections: Data Collection, Data Sharing, Data Retention, User Rights

### 3. Zero-Knowledge Encryption
- Client-side encryption of user preferences
- Argon2id key derivation from user passwords
- XSalsa20-Poly1305 authenticated encryption
- Key rotation support

### 4. Privacy Personas
- Multiple personas per user (e.g., "The Ghost", "The Contributor")
- Customizable preferences for data sharing, retention, tracking
- Custom rules engine for domain-specific preferences
- Default persona selection

### 5. Consent Management
- Global Privacy Control (GPC) header injection
- Do Not Track (DNT) header support
- Custom header generation based on preferences
- Automated recommendations

## Security

- All user data encrypted at rest and in transit
- Zero-knowledge architecture - server cannot read user preferences
- Secure key derivation using Argon2id
- Regular key rotation
- No storage of privacy policy content beyond caching

## Testing

The project uses a dual testing approach:

1. **Unit Tests**: Specific examples, edge cases, error conditions
2. **Property-Based Tests**: Verify correctness properties hold across all valid inputs

Run all tests:
```bash
npm test
```

Run only property-based tests:
```bash
npm run test:property
```

## Development Status

This is an MVP implementation with the following components completed:

- ✅ Core data models and TypeScript types
- ✅ Encryption utilities with zero-knowledge architecture
- ✅ NLP Engine Service (text extraction, entity recognition, classification)
- ✅ Label Generation Service (scoring, visual elements, label structure)
- ✅ Consent Vault Service (persona management, rules engine, consent generation)
- ✅ API Gateway (routing, authentication, rate limiting, webhooks)
- ✅ Browser Extension (Chrome Manifest V3, policy detection, GPC headers, overlay UI)
- ✅ Kill Switch Dashboard (Next.js, service management, persona management)
- ⏳ Database integration (currently using in-memory storage)
- ⏳ Comprehensive test suite (unit + property-based tests)
- ⏳ Cross-browser extension builds (Firefox, Safari)
- ⏳ Production deployment configuration

## Contributing

This project follows the requirements and design documents in `.kiro/specs/klarity/`.

## License

[License information to be added]
