#!/bin/bash

# Configuration
VPS_USER="root"
VPS_IP="72.60.213.116"
DEST_DIR="/root/teamup-backend"
# Auto-accept host keys (Project-specific convenience)
SSH_OPTS="-o StrictHostKeyChecking=no"

echo "🚀 Starting deployment to $VPS_USER@$VPS_IP..."

# 1. Create directory on VPS
echo "📁 Creating remote directory..."
ssh $SSH_OPTS $VPS_USER@$VPS_IP "mkdir -p $DEST_DIR"

# 2. Copy files
echo "pb Copying files..."
# Exclude node_modules, .git, dist, etc.
rsync -avz -e "ssh $SSH_OPTS" --exclude 'node_modules' --exclude '.git' --exclude 'dist' --exclude '.env' \
  ./ $VPS_USER@$VPS_IP:$DEST_DIR

# 3. Copy .env file
echo "🔑 Copying .env file..."
scp $SSH_OPTS .env $VPS_USER@$VPS_IP:$DEST_DIR/.env

# 4. Execute commands on VPS
echo "🔧 Configuring server and starting containers..."
ssh $SSH_OPTS $VPS_USER@$VPS_IP << EOF
  cd $DEST_DIR

  # Install Docker if not installed
  if ! command -v docker &> /dev/null; then
      echo "Cannot find docker. Installing Docker..."
      curl -fsSL https://get.docker.com -o get-docker.sh
      sh get-docker.sh
  fi

  # Start services
  echo "🐳 Starting Docker containers..."
  docker compose -f docker-compose.prod.yml down
  docker compose -f docker-compose.prod.yml up -d --build

  echo "✅ Deployment complete!"
EOF
