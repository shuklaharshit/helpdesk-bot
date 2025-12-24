#!/bin/bash

# Automated Firebase Deployment (assumes already logged in)
# Run 'firebase login' first in your terminal

set -e

echo "========================================="
echo "FIREBASE AUTOMATED DEPLOYMENT"
echo "========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

cd "$(dirname "$0")"

echo -e "${BLUE}Checking prerequisites...${NC}"

# Check OpenAI API key
OPENAI_KEY=$(grep "OPENAI_API_KEY=" .env | cut -d '=' -f2)
if [ "$OPENAI_KEY" = "your-openai-api-key-here" ] || [ -z "$OPENAI_KEY" ]; then
    echo -e "${RED}Error: OpenAI API key not set in .env${NC}"
    echo "Please edit .env and add your actual OpenAI API key (starts with sk-)"
    exit 1
fi
echo -e "${GREEN}✓ OpenAI API key found: ${OPENAI_KEY:0:7}...${NC}"

echo ""
echo -e "${BLUE}Step 1: Installing dependencies${NC}"
yarn install --frozen-lockfile
echo -e "${GREEN}✓ Dependencies installed${NC}"

echo ""
echo -e "${BLUE}Step 2: Building client${NC}"
yarn workspace client build
echo -e "${GREEN}✓ Client built${NC}"

echo ""
echo -e "${BLUE}Step 3: Building functions${NC}"
yarn workspace functions build
echo -e "${GREEN}✓ Functions built${NC}"

echo ""
echo -e "${BLUE}Step 4: Setting OpenAI secret${NC}"
echo "Setting OPENAI_API_KEY as Firebase secret..."
echo "$OPENAI_KEY" | firebase functions:secrets:set OPENAI_API_KEY --force
echo -e "${GREEN}✓ Secret configured${NC}"

echo ""
echo -e "${BLUE}Step 5: Deploying to Firebase${NC}"
echo "This will take 3-5 minutes..."
firebase deploy

echo ""
echo -e "${BLUE}Step 6: Seeding KB articles${NC}"
cd scripts
yarn seed-kb
cd ..
echo -e "${GREEN}✓ KB articles seeded${NC}"

echo ""
echo "========================================="
echo -e "${GREEN}DEPLOYMENT COMPLETE!${NC}"
echo "========================================="
echo ""
echo "App URL: https://helpdesk-ai-1e028.web.app"
echo "Console: https://console.firebase.google.com/project/helpdesk-ai-1e028"
echo ""
