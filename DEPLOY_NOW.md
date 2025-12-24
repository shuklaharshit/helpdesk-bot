# Deploy Now - Step-by-Step Commands

Follow these exact commands to deploy your helpdesk bot to Firebase production.

## Quick Deployment (5-10 minutes)

### Step 1: Login to Firebase

```bash
cd helpdesk-bot
firebase login
```

This opens a browser for authentication. Sign in with your Google account.

### Step 2: Link Your Firebase Project

```bash
firebase use --add
```

Select: `helpdesk-ai-1e028`
Enter alias: `production`

Or use directly:
```bash
firebase use helpdesk-ai-1e028
```

Verify:
```bash
firebase use
# Should show: Active project: helpdesk-ai-1e028 (production)
```

### Step 3: Set OpenAI API Key Secret

**IMPORTANT**: Functions in production read from Firebase secrets, NOT from .env

```bash
firebase functions:secrets:set OPENAI_API_KEY
```

When prompted, paste your OpenAI API key (starts with `sk-`).

**Get your key from .env:**
```bash
grep OPENAI_API_KEY .env
# Copy the value after the = sign
```

Verify it was set:
```bash
firebase functions:secrets:access OPENAI_API_KEY
# Should show your key (or "Access granted")
```

### Step 4: Build Client

```bash
yarn workspace client build
```

This creates `client/dist/` with production build.

### Step 5: Build Functions

```bash
yarn workspace functions build
```

This creates `functions/lib/` with compiled TypeScript.

### Step 6: Deploy Everything

```bash
firebase deploy
```

This deploys:
- ✅ Firestore rules and indexes
- ✅ Cloud Functions (chatMessage, submitFeedback, getMetricsSummary)
- ✅ Hosting (client app)

**Expected output:**
```
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/helpdesk-ai-1e028
Hosting URL: https://helpdesk-ai-1e028.web.app
Functions:
  chatMessage(us-central1): https://us-central1-helpdesk-ai-1e028.cloudfunctions.net/chatMessage
  submitFeedback(us-central1): https://us-central1-helpdesk-ai-1e028.cloudfunctions.net/submitFeedback
  getMetricsSummary(us-central1): https://us-central1-helpdesk-ai-1e028.cloudfunctions.net/getMetricsSummary
```

Deployment takes 3-5 minutes.

### Step 7: Seed KB Articles in Production

```bash
cd scripts
yarn seed-kb
cd ..
```

This populates Firestore with 22 IT helpdesk KB articles.

**Verify in Console:**
1. Open: https://console.firebase.google.com/project/helpdesk-ai-1e028
2. Go to Firestore Database
3. Check `kb_articles` collection has 22 documents

### Step 8: Test Production App

**Open your app:**
```
https://helpdesk-ai-1e028.web.app
```

**Test checklist:**
- [ ] App loads without errors
- [ ] Click "Sign In with Google" → Sign in successful
- [ ] Chat: "How do I reset my password?" → Gets KB answer
- [ ] Chat: "Create a ticket" → Ticket created with number
- [ ] Navigate to `/metrics` → Access denied (if not allowlisted)

### Step 9: Add Your Email to Metrics Allowlist (Optional)

If you want access to metrics:

1. Edit `shared/allowlist.ts`:
   ```typescript
   export const METRICS_ALLOWLIST: string[] = [
     'your-actual-email@gmail.com',  // <-- Add your email
     'admin@example.com',
   ];
   ```

2. Rebuild and redeploy functions:
   ```bash
   cd functions && yarn build && cd ..
   firebase deploy --only functions
   ```

3. Test metrics:
   - Sign in with your email
   - Navigate to `/metrics`
   - Should now show dashboard

## Alternative: Use Deploy Script

```bash
./scripts/deploy.sh
```

Choose option 1 for full deployment.

## Troubleshooting

### "Error: HTTP Error: 403, The caller does not have permission"

**Fix:** Enable required APIs:
```bash
# Open Firebase Console
# Go to: https://console.firebase.google.com/project/helpdesk-ai-1e028/settings/general
# Enable these APIs:
# - Cloud Functions API
# - Cloud Build API
# - Artifact Registry API
```

Or enable via command:
```bash
firebase projects:list
# This may prompt to enable required APIs
```

### "Error: Unable to authorize access to project"

**Fix:** Logout and login again:
```bash
firebase logout
firebase login
```

### Functions deploy fails with "OPENAI_API_KEY is not set"

**Fix:** Set the secret again:
```bash
firebase functions:secrets:set OPENAI_API_KEY
```

Make sure to paste the actual key (starts with `sk-`).

### "Error: An unexpected error has occurred"

**Fix:** Check your internet connection and retry:
```bash
firebase deploy --debug
```

### Hosting shows blank page

**Fix:** Rebuild client:
```bash
yarn workspace client build
firebase deploy --only hosting
```

### KB articles not found

**Fix:** Seed them:
```bash
cd scripts && yarn seed-kb
```

## Verification Commands

After deployment, verify everything:

```bash
# Check active project
firebase use

# Check deployed functions
firebase functions:list

# Check hosting
firebase hosting:channel:list

# View function logs
firebase functions:log --only chatMessage

# View all recent logs
firebase functions:log --limit 50
```

## Update After Changes

**Update functions only:**
```bash
cd functions && yarn build && cd ..
firebase deploy --only functions
```

**Update hosting only:**
```bash
yarn workspace client build
firebase deploy --only hosting
```

**Update Firestore rules:**
```bash
firebase deploy --only firestore:rules
```

## Rollback if Needed

**View recent deployments:**
```bash
firebase hosting:channel:list
```

**Rollback hosting:**
```bash
firebase hosting:rollback
```

**For functions:** Redeploy previous version from git.

## Monitor Production

**View live logs:**
```bash
firebase functions:log --follow
```

**Check Firestore usage:**
- https://console.firebase.google.com/project/helpdesk-ai-1e028/firestore

**Check function invocations:**
- https://console.firebase.google.com/project/helpdesk-ai-1e028/functions

## Cost Monitoring

Free tier limits:
- Functions: 2M invocations/month
- Firestore: 50K reads/day, 20K writes/day
- Hosting: 10GB storage

Monitor usage:
- https://console.firebase.google.com/project/helpdesk-ai-1e028/usage

## Next Steps

After successful deployment:

1. **Test thoroughly** using the test checklist in SMOKE_TEST.md
2. **Monitor logs** for any errors
3. **Check Firestore** for data being saved correctly
4. **Add custom domain** (optional):
   ```bash
   firebase hosting:channel:deploy production
   ```

5. **Set up monitoring alerts** in Firebase Console

---

**Your app is now live at:**
https://helpdesk-ai-1e028.web.app

**Firebase Console:**
https://console.firebase.google.com/project/helpdesk-ai-1e028
