#!/bin/bash

# Complete Firebase Deployment Script
# This script will deploy everything to Firebase production

set -e

echo "========================================="
echo "FIREBASE DEPLOYMENT - FULL SETUP"
echo "========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Change to project directory
cd "$(dirname "$0")"

echo -e "${BLUE}Step 1: Checking prerequisites...${NC}"
echo ""

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo -e "${RED}Error: Firebase CLI not found${NC}"
    echo "Install with: npm install -g firebase-tools"
    exit 1
fi
echo -e "${GREEN}✓ Firebase CLI installed${NC}"

# Check if .env exists
if [ ! -f ".env" ]; then
    echo -e "${RED}Error: .env file not found${NC}"
    exit 1
fi
echo -e "${GREEN}✓ .env file found${NC}"

# Check OpenAI API key
OPENAI_KEY=$(grep "OPENAI_API_KEY=" .env | cut -d '=' -f2)
if [ "$OPENAI_KEY" = "your-openai-api-key-here" ] || [ -z "$OPENAI_KEY" ]; then
    echo -e "${RED}Error: OpenAI API key not configured in .env${NC}"
    echo "Please add your OpenAI API key to .env file"
    echo "Get it from: https://platform.openai.com/api-keys"
    exit 1
fi
echo -e "${GREEN}✓ OpenAI API key configured in .env${NC}"

echo ""
echo -e "${BLUE}Step 2: Firebase Authentication${NC}"
echo ""
echo "Please authenticate with Firebase..."
echo "This will open a browser window."
echo ""
read -p "Press Enter to continue..."

firebase login

echo ""
echo -e "${GREEN}✓ Authenticated with Firebase${NC}"

echo ""
echo -e "${BLUE}Step 3: Selecting Firebase project${NC}"
echo ""

firebase use helpdesk-ai-1e028

echo -e "${GREEN}✓ Using project: helpdesk-ai-1e028${NC}"

echo ""
echo -e "${BLUE}Step 4: Setting OpenAI API Key Secret${NC}"
echo ""
echo "Firebase Functions in production use secrets (not .env)"
echo "We need to set the OpenAI API key as a Firebase secret."
echo ""
echo "Your OpenAI API key from .env: ${OPENAI_KEY:0:7}..."
echo ""
echo "Setting secret now..."

# Set the secret using the value from .env
echo "$OPENAI_KEY" | firebase functions:secrets:set OPENAI_API_KEY

echo -e "${GREEN}✓ OpenAI API key secret set${NC}"

echo ""
echo -e "${BLUE}Step 5: Installing dependencies${NC}"
echo ""

yarn install --frozen-lockfile

echo -e "${GREEN}✓ Dependencies installed${NC}"

echo ""
echo -e "${BLUE}Step 6: Building client${NC}"
echo ""

yarn workspace client build

echo -e "${GREEN}✓ Client built successfully${NC}"

echo ""
echo -e "${BLUE}Step 7: Building functions${NC}"
echo ""

yarn workspace functions build

echo -e "${GREEN}✓ Functions built successfully${NC}"

echo ""
echo -e "${BLUE}Step 8: Deploying to Firebase${NC}"
echo ""
echo "Deploying:"
echo "  - Firestore rules and indexes"
echo "  - Cloud Functions (3 functions)"
echo "  - Hosting (React app)"
echo ""
echo "This will take 3-5 minutes..."
echo ""

firebase deploy

echo ""
echo -e "${GREEN}✓ Deployment complete!${NC}"

echo ""
echo -e "${BLUE}Step 9: Seeding Knowledge Base${NC}"
echo ""
echo "Populating Firestore with IT helpdesk KB articles..."

cd scripts
yarn seed-kb
cd ..

echo -e "${GREEN}✓ KB articles seeded (22 articles)${NC}"

echo ""
echo "========================================="
echo -e "${GREEN}DEPLOYMENT SUCCESSFUL!${NC}"
echo "========================================="
echo ""

# Get project info
PROJECT="helpdesk-ai-1e028"

echo "Your app is now live at:"
echo -e "${GREEN}https://${PROJECT}.web.app${NC}"
echo ""
echo "Firebase Console:"
echo "https://console.firebase.google.com/project/${PROJECT}"
echo ""
echo "Next steps:"
echo "1. Test Google Sign-In: https://${PROJECT}.web.app"
echo "2. Test chat: Ask 'How do I reset my password?'"
echo "3. Test ticket: Say 'Create a ticket'"
echo "4. Test metrics: Navigate to /metrics"
echo ""
echo "To update your email for metrics access:"
echo "  1. Edit shared/allowlist.ts"
echo "  2. Add your email to METRICS_ALLOWLIST array"
echo "  3. Run: cd functions && yarn build && cd .."
echo "  4. Run: firebase deploy --only functions"
echo ""
echo "View logs: firebase functions:log"
echo "View Firestore: https://console.firebase.google.com/project/${PROJECT}/firestore"
echo ""
