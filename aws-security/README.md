# AWS Security Implementation Scripts

## Overview

These scripts automate the setup of enterprise-grade security for Klarity on AWS.

## Prerequisites

1. AWS CLI installed and configured
2. AWS account with admin access
3. Bash shell (Linux/Mac/WSL)
4. `jq` installed (for JSON parsing)

## Installation Order

Run these scripts in sequence:

### Phase 1: Foundation (30 minutes)

```bash
# 1. Set up VPC and network infrastructure
chmod +x 1-setup-vpc.sh
./1-setup-vpc.sh

# 2. Create security groups
chmod +x 2-setup-security-groups.sh
./2-setup-security-groups.sh

# 3. Set up secrets management
chmod +x 3-setup-secrets.sh
./3-setup-secrets.sh

# 4. Create KMS encryption keys
chmod +x 4-setup-kms.sh
./4-setup-kms.sh

# 5. Set up IAM roles
chmod +x 5-setup-iam.sh
./5-setup-iam.sh
```

### Phase 2: Data Layer (45 minutes)

```bash
# 6. Deploy RDS PostgreSQL
chmod +x 6-setup-rds.sh
./6-setup-rds.sh

# 7. Deploy ElastiCache Redis
chmod +x 7-setup-redis.sh
./7-setup-redis.sh

# 8. Create S3 buckets
chmod +x 8-setup-s3.sh
./8-setup-s3.sh
```

### Phase 3: Application Layer (60 minutes)

```bash
# 9. Set up ECS cluster
chmod +x 9-setup-ecs.sh
./9-setup-ecs.sh

# 10. Create Application Load Balancer
chmod +x 10-setup-alb.sh
./10-setup-alb.sh

# 11. Deploy services
chmod +x 11-deploy-services.sh
./11-deploy-services.sh
```

### Phase 4: Security Hardening (30 minutes)

```bash
# 12. Configure AWS WAF
chmod +x 12-setup-waf.sh
./12-setup-waf.sh

# 13. Set up CloudWatch monitoring
chmod +x 13-setup-monitoring.sh
./13-setup-monitoring.sh

# 14. Enable CloudTrail
chmod +x 14-setup-cloudtrail.sh
./14-setup-cloudtrail.sh
```

## What Gets Created

### Network Layer
- VPC with CIDR 10.0.0.0/16
- 6 subnets across 2 availability zones
  - 2 public subnets (ALB, NAT Gateway)
  - 2 private subnets (ECS services)
  - 2 database subnets (RDS, Redis)
- Internet Gateway
- NAT Gateway
- Route tables

### Security Layer
- 4 security groups (ALB, ECS, RDS, Redis)
- KMS encryption keys
- AWS Secrets Manager secrets
- IAM roles with least privilege
- AWS WAF with protection rules

### Data Layer
- RDS PostgreSQL (encrypted)
- ElastiCache Redis (encrypted)
- S3 buckets (encrypted)
- Automated backups

### Application Layer
- ECS Fargate cluster
- Application Load Balancer (HTTPS)
- 4 microservices
- CloudWatch logging

### Monitoring Layer
- CloudWatch Logs
- CloudWatch Metrics
- CloudWatch Alarms
- CloudTrail audit logs

## Configuration Files

After running the scripts, you'll have these config files:

- `vpc-config.json` - VPC and subnet IDs
- `security-groups.json` - Security group IDs
- `kms-keys.json` - KMS key ARNs
- `iam-roles.json` - IAM role ARNs
- `rds-config.json` - RDS endpoint and details
- `redis-config.json` - Redis endpoint
- `ecs-config.json` - ECS cluster details

## Cost Estimate

Running all these resources will cost approximately:

- **Development**: ~$150/month
- **Production**: ~$450/month

See `../AWS_SECURITY_IMPLEMENTATION.md` for detailed cost breakdown.

## Security Features

✅ All data encrypted at rest (KMS)
✅ All data encrypted in transit (TLS 1.2+)
✅ Zero-knowledge architecture support
✅ Secrets stored in Secrets Manager
✅ Network isolation (private subnets)
✅ WAF protection against attacks
✅ CloudWatch monitoring and alerts
✅ CloudTrail audit logging
✅ Automated backups (30 days)
✅ Multi-AZ deployment

## Cleanup

To delete all resources:

```bash
chmod +x cleanup-all.sh
./cleanup-all.sh
```

⚠️ WARNING: This will delete ALL Klarity resources in AWS!

## Troubleshooting

### Script fails with "VPC not found"
Make sure you run scripts in order. Each script depends on the previous one.

### "Access Denied" errors
Check that your AWS CLI is configured with admin credentials:
```bash
aws sts get-caller-identity
```

### Resources already exist
If you need to re-run a script, delete the resources first or use the cleanup script.

## Support

For detailed documentation, see:
- `../AWS_SECURITY_IMPLEMENTATION.md` - Complete security guide
- `../QUICK_START_AI.md` - AI setup options
- `../README.md` - Project overview

## Next Steps

After running all scripts:

1. Update your application `.env` files with the new endpoints
2. Deploy your application code
3. Test all endpoints
4. Set up monitoring dashboards
5. Configure backup schedules
6. Run security audit

Happy securing! 🔒
