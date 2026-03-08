#!/bin/bash
# Phase 1: Security Groups Setup

set -e

echo "=== Setting up Security Groups ==="

# Load VPC config
VPC_ID=$(cat vpc-config.json | grep vpcId | cut -d'"' -f4)
REGION="us-east-1"
PROJECT="klarity"

# ALB Security Group
echo "Creating ALB security group..."
ALB_SG=$(aws ec2 create-security-group \
  --group-name ${PROJECT}-alb-sg \
  --description "Security group for Application Load Balancer" \
  --vpc-id $VPC_ID \
  --query 'GroupId' \
  --output text)

# Allow HTTPS from internet
aws ec2 authorize-security-group-ingress \
  --group-id $ALB_SG \
  --protocol tcp \
  --port 443 \
  --cidr 0.0.0.0/0

# Allow HTTP (for redirect to HTTPS)
aws ec2 authorize-security-group-ingress \
  --group-id $ALB_SG \
  --protocol tcp \
  --port 80 \
  --cidr 0.0.0.0/0

# ECS Services Security Group
echo "Creating ECS security group..."
ECS_SG=$(aws ec2 create-security-group \
  --group-name ${PROJECT}-ecs-sg \
  --description "Security group for ECS services" \
  --vpc-id $VPC_ID \
  --query 'GroupId' \
  --output text)

# Allow traffic from ALB
aws ec2 authorize-security-group-ingress \
  --group-id $ECS_SG \
  --protocol tcp \
  --port 3000 \
  --source-group $ALB_SG

aws ec2 authorize-security-group-ingress \
  --group-id $ECS_SG \
  --protocol tcp \
  --port 3001 \
  --source-group $ALB_SG

aws ec2 authorize-security-group-ingress \
  --group-id $ECS_SG \
  --protocol tcp \
  --port 3002 \
  --source-group $ALB_SG

aws ec2 authorize-security-group-ingress \
  --group-id $ECS_SG \
  --protocol tcp \
  --port 3003 \
  --source-group $ALB_SG

# Allow inter-service communication
aws ec2 authorize-security-group-ingress \
  --group-id $ECS_SG \
  --protocol tcp \
  --port 3000-3003 \
  --source-group $ECS_SG

# RDS Security Group
echo "Creating RDS security group..."
RDS_SG=$(aws ec2 create-security-group \
  --group-name ${PROJECT}-rds-sg \
  --description "Security group for RDS PostgreSQL" \
  --vpc-id $VPC_ID \
  --query 'GroupId' \
  --output text)

# Allow PostgreSQL from ECS only
aws ec2 authorize-security-group-ingress \
  --group-id $RDS_SG \
  --protocol tcp \
  --port 5432 \
  --source-group $ECS_SG

# ElastiCache Security Group
echo "Creating ElastiCache security group..."
REDIS_SG=$(aws ec2 create-security-group \
  --group-name ${PROJECT}-redis-sg \
  --description "Security group for ElastiCache Redis" \
  --vpc-id $VPC_ID \
  --query 'GroupId' \
  --output text)

# Allow Redis from ECS only
aws ec2 authorize-security-group-ingress \
  --group-id $REDIS_SG \
  --protocol tcp \
  --port 6379 \
  --source-group $ECS_SG

# Save configuration
cat > security-groups.json <<EOF
{
  "albSecurityGroup": "$ALB_SG",
  "ecsSecurityGroup": "$ECS_SG",
  "rdsSecurityGroup": "$RDS_SG",
  "redisSecurityGroup": "$REDIS_SG"
}
EOF

echo "✅ Security groups created!"
echo "Configuration saved to security-groups.json"
