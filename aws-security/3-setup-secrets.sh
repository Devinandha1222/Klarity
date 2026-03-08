#!/bin/bash
# Phase 1: Secrets Manager Setup

set -e

echo "=== Setting up AWS Secrets Manager ==="

REGION="us-east-1"
PROJECT="klarity"

# Generate strong passwords
DB_PASSWORD=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -base64 64)
REDIS_TOKEN=$(openssl rand -base64 32)

echo "Creating secrets..."

# Database credentials
aws secretsmanager create-secret \
  --name ${PROJECT}/db/master \
  --description "RDS PostgreSQL master credentials" \
  --secret-string "{
    \"username\": \"klarityadmin\",
    \"password\": \"$DB_PASSWORD\",
    \"engine\": \"postgres\",
    \"port\": 5432,
    \"dbname\": \"klarity\"
  }" \
  --region $REGION

# JWT secret
aws secretsmanager create-secret \
  --name ${PROJECT}/jwt/secret \
  --description "JWT signing secret" \
  --secret-string "$JWT_SECRET" \
  --region $REGION

# Redis auth token
aws secretsmanager create-secret \
  --name ${PROJECT}/redis/auth \
  --description "Redis authentication token" \
  --secret-string "$REDIS_TOKEN" \
  --region $REGION

# Encryption key version
aws secretsmanager create-secret \
  --name ${PROJECT}/encryption/version \
  --description "Current encryption key version" \
  --secret-string "1" \
  --region $REGION

echo "✅ Secrets created successfully!"
echo ""
echo "Secret ARNs:"
aws secretsmanager list-secrets \
  --filters Key=name,Values=${PROJECT}/ \
  --query 'SecretList[*].[Name,ARN]' \
  --output table

echo ""
echo "⚠️  IMPORTANT: These secrets are now stored securely in AWS Secrets Manager"
echo "⚠️  Never commit secrets to git or store in .env files in production"
