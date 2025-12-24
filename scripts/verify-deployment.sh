#!/bin/bash

# Deployment Verification Script
# Run this after deployment to verify everything works

set -e

echo "========================================="
echo "Deployment Verification"
echo "========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Get project
PROJECT=$(firebase use 2>&1 | grep "Active project" | awk '{print $3}' || echo "")
if [ -z "$PROJECT" ]; then
    echo -e "${RED}Error: No Firebase project selected${NC}"
    exit 1
fi

echo -e "${GREEN}Testing project: ${PROJECT}${NC}"
echo ""

# Test 1: Check functions are deployed
echo "Test 1: Checking deployed functions..."
FUNCTIONS=$(firebase functions:list 2>&1 | grep -c "chatMessage\|submitFeedback\|getMetricsSummary" || echo "0")
if [ "$FUNCTIONS" -ge "3" ]; then
    echo -e "${GREEN}✓ All 3 functions deployed${NC}"
else
    echo -e "${RED}✗ Functions missing (expected 3, found $FUNCTIONS)${NC}"
fi
echo ""

# Test 2: Check hosting is deployed
echo "Test 2: Checking hosting deployment..."
HOSTING_URL="https://${PROJECT}.web.app"
echo "Testing: $HOSTING_URL"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$HOSTING_URL" || echo "000")
if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✓ Hosting is live and responding${NC}"
else
    echo -e "${RED}✗ Hosting not responding (HTTP $HTTP_CODE)${NC}"
fi
echo ""

# Test 3: Check Firestore
echo "Test 3: Checking Firestore configuration..."
if firebase firestore:rules 2>&1 | grep -q "rules_version"; then
    echo -e "${GREEN}✓ Firestore rules configured${NC}"
else
    echo -e "${YELLOW}⚠ Could not verify Firestore rules${NC}"
fi
echo ""

# Test 4: Check OpenAI secret
echo "Test 4: Checking OpenAI API key secret..."
if firebase functions:secrets:access OPENAI_API_KEY 2>&1 | grep -q "sk-"; then
    echo -e "${GREEN}✓ OpenAI API key secret is set${NC}"
elif firebase functions:secrets:access OPENAI_API_KEY 2>&1 | grep -q "Access granted"; then
    echo -e "${GREEN}✓ OpenAI API key secret is set${NC}"
else
    echo -e "${RED}✗ OpenAI API key secret not found${NC}"
    echo "  Run: firebase functions:secrets:set OPENAI_API_KEY"
fi
echo ""

# Test 5: Check KB articles (requires firestore data)
echo "Test 5: Checking KB articles..."
echo -e "${YELLOW}→ Manual check required:${NC}"
echo "  1. Go to: https://console.firebase.google.com/project/${PROJECT}/firestore"
echo "  2. Check if 'kb_articles' collection has 20+ documents"
echo "  3. If not, run: cd scripts && yarn seed-kb"
echo ""

# Summary
echo "========================================="
echo "Verification Summary"
echo "========================================="
echo ""
echo "App URL: $HOSTING_URL"
echo "Console: https://console.firebase.google.com/project/${PROJECT}"
echo ""
echo "Manual tests to perform:"
echo "1. Open app and sign in with Google"
echo "2. Test chat: 'How do I reset my password?'"
echo "3. Test ticket: 'Create a ticket'"
echo "4. Test metrics: Navigate to /metrics"
echo ""
echo "See DEPLOY_NOW.md for detailed verification steps"
echo ""
