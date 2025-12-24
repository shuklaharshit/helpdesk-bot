#!/bin/bash

# Helpdesk Bot Deployment Script
# This script deploys the Firebase app to production

set -e

echo "========================================="
echo "Helpdesk Bot Production Deployment"
echo "========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo -e "${RED}Error: Firebase CLI is not installed.${NC}"
    echo "Install it with: npm install -g firebase-tools"
    exit 1
fi

# Check if logged in to Firebase
if ! firebase projects:list &> /dev/null; then
    echo -e "${RED}Error: Not logged in to Firebase.${NC}"
    echo "Run: firebase login"
    exit 1
fi

# Check if project is set
CURRENT_PROJECT=$(firebase use 2>&1 | grep "Active project" | awk '{print $3}' || echo "")
if [ -z "$CURRENT_PROJECT" ]; then
    echo -e "${RED}Error: No Firebase project selected.${NC}"
    echo "Run: firebase use --add"
    exit 1
fi

echo -e "${GREEN}Using Firebase project: ${CURRENT_PROJECT}${NC}"
echo ""

# Verify .env exists
if [ ! -f ".env" ]; then
    echo -e "${RED}Error: .env file not found.${NC}"
    echo "Create .env with Firebase configuration."
    exit 1
fi

# Check for OpenAI API key in .env
if ! grep -q "OPENAI_API_KEY" .env; then
    echo -e "${YELLOW}Warning: OPENAI_API_KEY not found in .env${NC}"
    echo "Make sure to set it as a Firebase secret (see DEPLOYMENT.md)"
fi

echo "Step 1: Installing dependencies..."
yarn install --frozen-lockfile

echo ""
echo "Step 2: Building client..."
yarn workspace client build

echo ""
echo "Step 3: Building functions..."
yarn workspace functions build

echo ""
echo "What would you like to deploy?"
echo "  1) Everything (Firestore rules, Indexes, Functions, Hosting)"
echo "  2) Functions only"
echo "  3) Firestore rules and indexes only"
echo "  4) Hosting only"
echo "  5) Functions + Hosting"

read -p "Enter choice (1-5): " choice

case $choice in
    1)
        echo ""
        echo -e "${GREEN}Deploying everything...${NC}"
        firebase deploy
        ;;
    2)
        echo ""
        echo -e "${GREEN}Deploying functions only...${NC}"
        firebase deploy --only functions
        ;;
    3)
        echo ""
        echo -e "${GREEN}Deploying Firestore rules and indexes...${NC}"
        firebase deploy --only firestore:rules,firestore:indexes
        ;;
    4)
        echo ""
        echo -e "${GREEN}Deploying hosting only...${NC}"
        firebase deploy --only hosting
        ;;
    5)
        echo ""
        echo -e "${GREEN}Deploying functions and hosting...${NC}"
        firebase deploy --only functions,hosting
        ;;
    *)
        echo -e "${RED}Invalid choice. Exiting.${NC}"
        exit 1
        ;;
esac

echo ""
echo "========================================="
echo -e "${GREEN}Deployment complete!${NC}"
echo "========================================="
echo ""
echo "Next steps:"
echo "1. Seed KB articles: cd scripts && yarn seed-kb"
echo "2. Verify deployment at your Firebase Hosting URL"
echo "3. Test Google Sign-In"
echo "4. Test chat functionality"
echo "5. Verify metrics access control"
echo ""
echo "View your app:"
echo "  - Hosting: https://${CURRENT_PROJECT}.web.app"
echo "  - Console: https://console.firebase.google.com/project/${CURRENT_PROJECT}"
echo ""
