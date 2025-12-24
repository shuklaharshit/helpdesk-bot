# Deployment Guide

This guide walks you through deploying the Helpdesk Bot to Firebase production.

## Prerequisites

- ✅ Firebase project created: `helpdesk-ai-1e028`
- ✅ Firebase project has Firestore and Authentication enabled
- ✅ `.env` file configured with Firebase credentials
- ✅ OpenAI API key available

## Deployment Steps

### 1. Install Firebase CLI (Already Done)

```bash
npm install -g firebase-tools
```

Verify installation:
```bash
firebase --version
# Should show: 13.x.x or later
```

### 2. Login to Firebase

```bash
cd helpdesk-bot
firebase login
```

This will open a browser window for authentication.

### 3. Link Firebase Project

```bash
firebase use --add
```

Select your project: `helpdesk-ai-1e028`

Give it an alias (e.g., "production"):
```
? Which project do you want to add? helpdesk-ai-1e028
? What alias do you want to use for this project? (e.g. staging) production
```

Verify project is set:
```bash
firebase use
# Should show: Active project: helpdesk-ai-1e028
```

### 4. Set OpenAI API Key as Firebase Secret

Firebase Functions require secrets to be set via the CLI (not in .env):

```bash
firebase functions:secrets:set OPENAI_API_KEY
```

When prompted, paste your OpenAI API key (starts with `sk-`).

**Important**: This is separate from the `.env` file. The `.env` file is for local development with emulators. Production functions read from Firebase secrets.

Verify the secret was set:
```bash
firebase functions:secrets:access OPENAI_API_KEY
```

### 5. Configure Hosting (First Time Only)

Update `firebase.json` to configure hosting:

```bash
# This is already done in your firebase.json
# Hosting serves from client/dist
```

### 6. Build Everything

```bash
# Install all dependencies
yarn install

# Build client
yarn workspace client build

# Build functions
yarn workspace functions build
```

### 7. Deploy

#### Option A: Use the Deploy Script (Recommended)

```bash
./scripts/deploy.sh
```

Choose option 1 for first deployment (deploys everything).

#### Option B: Manual Deployment

**Deploy everything:**
```bash
firebase deploy
```

**Deploy specific components:**
```bash
# Firestore rules and indexes first (recommended)
firebase deploy --only firestore:rules,firestore:indexes

# Then functions
firebase deploy --only functions

# Then hosting
firebase deploy --only hosting
```

### 8. Seed Production KB Articles

After deployment, seed the knowledge base:

```bash
cd scripts
yarn seed-kb
cd ..
```

**Note**: The seed script uses the `.env` file, which should have your production Firebase project credentials.

### 9. Verify Deployment

#### Check Deployment URLs

After deployment, Firebase CLI will show:

```
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/helpdesk-ai-1e028
Hosting URL: https://helpdesk-ai-1e028.web.app
```

#### Verify in Firebase Console

1. Open: https://console.firebase.google.com/project/helpdesk-ai-1e028

2. **Check Functions:**
   - Go to Functions section
   - Verify 3 functions deployed:
     - `chatMessage`
     - `submitFeedback`
     - `getMetricsSummary`

3. **Check Firestore:**
   - Go to Firestore Database
   - Verify `kb_articles` collection has 20+ documents
   - Verify rules are active

4. **Check Hosting:**
   - Go to Hosting section
   - Verify latest deployment is live

#### Test the Live App

1. **Open your app:**
   ```
   https://helpdesk-ai-1e028.web.app
   ```

2. **Test Google Sign-In:**
   - Click "Sign In with Google"
   - Use a real Google account
   - Verify sign-in successful
   - Verify email shows in header

3. **Test Chat:**
   - Ask: "How do I reset my password?"
   - Verify response from KB article
   - Check response time (should be 2-5s)

4. **Test Ticket Creation:**
   - Say: "I need to create a ticket"
   - Verify ticket created with number (TKT-000001)
   - Verify green ticket card appears

5. **Test Ticket Status:**
   - Ask: "What's the status of ticket TKT-000001?"
   - Verify ticket details returned

6. **Test Metrics Access Control:**
   - Navigate to `/metrics`
   - If your email is NOT in `shared/allowlist.ts`:
     - ✅ Should show "Access Denied"
   - If your email IS in allowlist:
     - ✅ Should show metrics dashboard

## Common Deployment Issues

### Issue: "Permission denied" when deploying functions

**Cause**: Not logged in or insufficient permissions.

**Fix**:
```bash
firebase login --reauth
```

### Issue: "Resource already exists" during first deploy

**Cause**: Indexes already exist from manual creation.

**Fix**: Deploy rules and indexes separately:
```bash
firebase deploy --only firestore:rules
# Wait for success, then:
firebase deploy --only firestore:indexes
```

### Issue: Functions fail with "OPENAI_API_KEY not set"

**Cause**: Secret not configured.

**Fix**:
```bash
firebase functions:secrets:set OPENAI_API_KEY
# Paste your key when prompted
```

### Issue: Hosting shows 404

**Cause**: Build folder not configured correctly.

**Fix**: Verify `firebase.json` has:
```json
{
  "hosting": {
    "public": "client/dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

Then rebuild and redeploy:
```bash
yarn workspace client build
firebase deploy --only hosting
```

### Issue: KB articles not found in production

**Cause**: Not seeded after deployment.

**Fix**:
```bash
cd scripts
yarn seed-kb
```

Verify in Firestore console that `kb_articles` collection has documents.

### Issue: "Cannot read properties of undefined" in functions

**Cause**: Environment variables not loading.

**Fix**: Firebase Functions use secrets, not .env. Make sure to set:
```bash
firebase functions:secrets:set OPENAI_API_KEY
```

## Updating After Deployment

### Update Functions

```bash
cd functions
yarn build
cd ..
firebase deploy --only functions
```

### Update Hosting (Client)

```bash
yarn workspace client build
firebase deploy --only hosting
```

### Update Firestore Rules

```bash
firebase deploy --only firestore:rules
```

### Update Everything

```bash
./scripts/deploy.sh
# Choose option 1
```

## Monitoring & Logs

### View Function Logs

```bash
firebase functions:log
```

Or in Firebase Console:
- Go to Functions
- Click on a function name
- View "Logs" tab

### View Firestore Usage

In Firebase Console:
- Go to Firestore Database
- Click "Usage" tab
- Monitor reads/writes

### View Hosting Traffic

In Firebase Console:
- Go to Hosting
- Click on your site
- View analytics

## Security Checklist

Before going live:

- [ ] Verify Firestore rules are deployed
- [ ] Test that users can only access their own data
- [ ] Verify metrics endpoint blocks unauthorized users
- [ ] Test that KB articles are read-only
- [ ] Ensure OPENAI_API_KEY secret is set
- [ ] Verify Google Sign-In domain is authorized
- [ ] Review function CORS settings
- [ ] Check that counters are server-only

## Performance Optimization

For production:

1. **Enable Function Concurrency:**
   ```bash
   # In functions/src/index.ts, add:
   export const chatMessage = functions
     .runWith({ minInstances: 1, concurrency: 80 })
     .https.onCall(...)
   ```

2. **Cache KB Articles:**
   Already implemented - articles load once per warm instance.

3. **Add Metrics Cron Job:**
   Pre-aggregate metrics daily instead of real-time calculation.

4. **Implement Rate Limiting:**
   Add rate limiting to prevent abuse:
   ```typescript
   // Check requests per user per minute
   ```

## Rollback

If deployment has issues:

1. **View previous versions:**
   ```bash
   firebase hosting:channel:list
   ```

2. **Rollback hosting:**
   ```bash
   firebase hosting:rollback
   ```

3. **Rollback functions:**
   Functions cannot be rolled back automatically. Redeploy previous version:
   ```bash
   git checkout <previous-commit>
   firebase deploy --only functions
   git checkout main
   ```

## Cost Estimation

Free tier limits:
- **Cloud Functions**: 2M invocations/month
- **Firestore**: 50K reads/day, 20K writes/day
- **Hosting**: 10GB storage, 360MB/day transfer
- **Authentication**: Unlimited

Estimated costs for 100 users/day:
- Functions: ~$0-5/month
- Firestore: ~$0-2/month
- Total: ~$5-10/month

## Support

If deployment fails:

1. Check Firebase Console for error messages
2. Review function logs: `firebase functions:log`
3. Verify all steps in this guide completed
4. Check that `.env` has correct production credentials
5. Ensure OpenAI API key secret is set correctly

## Next Steps After Deployment

1. **Add Custom Domain** (optional):
   ```bash
   firebase hosting:channel:deploy production --expires 30d
   ```

2. **Set up Monitoring**:
   - Enable Firebase Performance Monitoring
   - Set up alerts for function errors

3. **Configure Backups**:
   - Enable Firestore automatic backups

4. **Add Analytics**:
   - Enable Google Analytics in Firebase Console

---

**Deployment complete!** Your app is now live at:
https://helpdesk-ai-1e028.web.app
