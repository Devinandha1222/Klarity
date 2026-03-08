# Klarity AWS Security Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         INTERNET                                 │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CloudFront (CDN)                              │
│  • DDoS Protection (AWS Shield)                                  │
│  • SSL/TLS Termination                                           │
│  • Caching                                                       │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    AWS WAF (Firewall)                            │
│  • Rate Limiting (2000 req/min)                                  │
│  • SQL Injection Protection                                      │
│  • XSS Protection                                                │
│  • Known Bad Inputs Blocking                                     │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                 VPC (10.0.0.0/16)                                │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │           PUBLIC SUBNETS (10.0.1.0/24, 10.0.2.0/24)      │   │
│  │                                                            │   │
│  │  ┌──────────────────────────────────────────────────┐    │   │
│  │  │  Application Load Balancer (HTTPS only)          │    │   │
│  │  │  • SSL Certificate (ACM)                          │    │   │
│  │  │  • Security Group: Allow 80, 443 from internet   │    │   │
│  │  └──────────────────┬───────────────────────────────┘    │   │
│  │                     │                                      │   │
│  │  ┌──────────────────┴───────────────────────────────┐    │   │
│  │  │  NAT Gateway (for outbound traffic)              │    │   │
│  │  └──────────────────────────────────────────────────┘    │   │
│  └──────────────────────┬───────────────────────────────────┘   │
│                         │                                         │
│  ┌──────────────────────┴───────────────────────────────────┐   │
│  │        PRIVATE SUBNETS (10.0.10.0/24, 10.0.11.0/24)      │   │
│  │        (No direct internet access)                        │   │
│  │                                                            │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │         ECS Fargate Cluster                        │  │   │
│  │  │  Security Group: Only from ALB + inter-service     │  │   │
│  │  │                                                     │  │   │
│  │  │  ┌──────────────┐  ┌──────────────┐               │  │   │
│  │  │  │ API Gateway  │  │  NLP Engine  │               │  │   │
│  │  │  │  Port 3000   │  │  Port 3001   │               │  │   │
│  │  │  └──────────────┘  └──────────────┘               │  │   │
│  │  │                                                     │  │   │
│  │  │  ┌──────────────┐  ┌──────────────┐               │  │   │
│  │  │  │Label Gen     │  │Consent Vault │               │  │   │
│  │  │  │  Port 3002   │  │  Port 3003   │               │  │   │
│  │  │  └──────────────┘  └──────────────┘               │  │   │
│  │  └────────────────────────┬───────────────────────────┘  │   │
│  └───────────────────────────┼──────────────────────────────┘   │
│                              │                                   │
│  ┌───────────────────────────┴──────────────────────────────┐   │
│  │      DATABASE SUBNETS (10.0.20.0/24, 10.0.21.0/24)       │   │
│  │      (Fully isolated, no internet)                        │   │
│  │                                                            │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │  RDS PostgreSQL (Multi-AZ)                         │  │   │
│  │  │  • AES-256 Encryption (KMS)                        │  │   │
│  │  │  • Automated Backups (30 days)                     │  │   │
│  │  │  • Security Group: Only from ECS on port 5432     │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │                                                            │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │  ElastiCache Redis (Multi-AZ)                      │  │   │
│  │  │  • AES-256 Encryption (KMS)                        │  │   │
│  │  │  • TLS in Transit                                  │  │   │
│  │  │  • Security Group: Only from ECS on port 6379     │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  └────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    SUPPORTING SERVICES                           │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ AWS KMS      │  │  Secrets     │  │  CloudWatch  │          │
│  │ (Encryption) │  │  Manager     │  │  (Monitoring)│          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ CloudTrail   │  │  S3 Buckets  │  │   Bedrock    │          │
│  │ (Audit Logs) │  │  (Storage)   │  │  (AI Models) │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. User Request Flow
```
Browser Extension
    ↓ (HTTPS)
CloudFront
    ↓ (HTTPS)
AWS WAF (validates request)
    ↓ (HTTPS)
Application Load Balancer
    ↓ (HTTP - internal)
API Gateway (ECS)
    ↓
NLP Engine / Consent Vault / Label Gen
    ↓
RDS / Redis
```

### 2. Zero-Knowledge Encryption Flow
```
User Password (browser only)
    ↓
PBKDF2 Key Derivation (100k iterations)
    ↓
XSalsa20-Poly1305 Encryption
    ↓
Encrypted Blob → API Gateway
    ↓
Store in RDS (server cannot decrypt)
    ↓
Retrieve Encrypted Blob
    ↓
Return to Browser
    ↓
Decrypt in Browser (user password)
```

### 3. AI Analysis Flow
```
Privacy Policy URL
    ↓
NLP Engine (ECS)
    ↓
Check Redis Cache
    ↓ (if not cached)
Fetch Policy Content
    ↓
Amazon Bedrock (Claude AI)
    ↓
Extract Data Facts
    ↓
Cache in Redis
    ↓
Return to Client
```

## Security Layers

```
┌─────────────────────────────────────────────────────────┐
│ Layer 7: Application Security                           │
│ • Input validation                                       │
│ • JWT authentication                                     │
│ • Rate limiting                                          │
│ • Zero-knowledge encryption                              │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ Layer 6: API Security                                    │
│ • AWS WAF (firewall)                                     │
│ • API Gateway throttling                                 │
│ • Request validation                                     │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ Layer 5: Network Security                                │
│ • Security Groups (stateful firewall)                    │
│ • Network ACLs (stateless firewall)                      │
│ • Private subnets (no internet)                          │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ Layer 4: Data Security                                   │
│ • Encryption at rest (KMS)                               │
│ • Encryption in transit (TLS)                            │
│ • Secrets Manager                                        │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ Layer 3: Access Control                                  │
│ • IAM roles (least privilege)                            │
│ • MFA for admins                                         │
│ • No long-term credentials                               │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ Layer 2: Monitoring & Logging                            │
│ • CloudWatch Logs                                        │
│ • CloudWatch Alarms                                      │
│ • CloudTrail audit logs                                  │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ Layer 1: Physical Security                               │
│ • AWS data centers                                       │
│ • SOC 2 certified                                        │
│ • ISO 27001 certified                                    │
└─────────────────────────────────────────────────────────┘
```

## Threat Model & Mitigations

| Threat | Mitigation |
|--------|-----------|
| DDoS Attack | CloudFront + AWS Shield + WAF rate limiting |
| SQL Injection | Parameterized queries + WAF rules |
| XSS Attack | Input sanitization + CSP headers + WAF |
| Man-in-the-Middle | TLS 1.2+ everywhere + HSTS |
| Data Breach | Zero-knowledge encryption + KMS |
| Unauthorized Access | IAM roles + Security Groups + MFA |
| Insider Threat | Audit logs + Least privilege + Monitoring |
| Service Disruption | Multi-AZ + Auto-scaling + Backups |
| Credential Theft | Secrets Manager + Rotation + No long-term keys |
| Malicious Input | Input validation + Rate limiting + WAF |

## Compliance Mapping

```
GDPR Requirements → Klarity Implementation
├─ Data Encryption → KMS + TLS + Zero-knowledge
├─ Right to Access → API endpoint for data export
├─ Right to Erasure → Automated deletion workflow
├─ Data Portability → JSON export format
├─ Consent Management → Granular preferences
├─ Breach Notification → CloudWatch alarms
└─ Privacy by Design → Zero-knowledge architecture

CCPA Requirements → Klarity Implementation
├─ Data Disclosure → Privacy policy + API docs
├─ Opt-out Mechanisms → One-click preferences
├─ Data Deletion → Automated deletion
└─ No Selling Data → Architecture prevents it

SOC 2 Controls → Klarity Implementation
├─ Security → Encryption + Access controls
├─ Availability → Multi-AZ + Auto-scaling
├─ Processing Integrity → Validation + Error handling
├─ Confidentiality → Zero-knowledge + Encryption
└─ Privacy → GDPR/CCPA compliance
```

---

This architecture provides defense-in-depth with multiple security layers, ensuring that even if one layer is compromised, others protect the system.
