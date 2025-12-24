# Helpdesk Bot - IT Support Chatbot

A full-stack Firebase + React prototype for an AI-powered IT helpdesk with ticket management, KB retrieval, and metrics dashboard.

## Live Demo

**[Try the live demo here](https://helpdesk-ai-1e028.web.app/)**

Experience the chatbot in action:
- Ask IT support questions (e.g., "How do I reset my password?")
- Create and manage support tickets
- Test the AI-powered knowledge base retrieval
- Sign in with Google to explore full features

## Features

- **AI Chat Assistant**: OpenAI GPT-powered helpdesk with intent detection
- **KB-Lite Retrieval**: In-memory keyword-based knowledge base (20+ IT articles)
- **Ticket Management**: Create, check status, and close tickets
- **Metrics Dashboard**: Real-time performance metrics (allowlist-protected)
- **Google Sign-In**: Firebase Authentication
- **Mobile-First UI**: Responsive Tailwind CSS design

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Firebase Cloud Functions (TypeScript)
- **Database**: Cloud Firestore
- **Auth**: Firebase Authentication (Google Sign-In)
- **AI**: OpenAI GPT-4o-mini
- **Package Manager**: Yarn Workspaces

## Project Structure

```
helpdesk-bot/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # Layout, Header
│   │   ├── pages/       # ChatPage, MetricsPage
│   │   ├── lib/         # firebase.ts, useAuth.ts
│   │   └── styles/      # Tailwind CSS
│   └── package.json
├── functions/           # Firebase Cloud Functions
│   ├── src/
│   │   └── index.ts     # chatMessage, submitFeedback, getMetricsSummary
│   └── package.json
├── shared/              # Shared code
│   └── allowlist.ts     # Metrics access control
├── scripts/             # Utility scripts
│   └── seed-kb.ts       # KB article seeder
├── firestore.rules      # Firestore security rules
├── firestore.indexes.json  # Firestore indexes
├── firebase.json        # Firebase configuration
├── .env                 # Environment variables
├── .env.example         # Environment template
└── SMOKE_TEST.md        # Test checklist
```

## Data Model

### Firestore Collections

- `conversations/{conversationId}`: `{ uid, createdAt }`
  - `messages/{messageId}`: `{ role, content, createdAt, latencyMs?, outcome? }`
- `tickets/{ticketId}`: `{ ticketNo, uid, issueSummary, category, priority, status, createdAt, updates[] }`
- `feedback/{id}`: `{ uid, conversationId, rating, comment?, createdAt }`
- `kb_articles/{id}`: `{ title, category, keywords[], content, updatedAt }`
- `counters/{id}`: Server-only ticket counter
- `metricsDaily/{yyyy-mm-dd}`: Server-only summary (future use)

## Prerequisites

- **Node.js** 18+
- **Yarn** 3.6+
- **Firebase CLI**: `npm install -g firebase-tools`
- **OpenAI API Key**: Get from https://platform.openai.com/api-keys

## Setup Instructions

### 1. Install Dependencies

```bash
cd helpdesk-bot
yarn install
```

This installs dependencies for all workspaces (root, client, functions, shared, scripts).

### 2. Configure Environment Variables

The `.env` file has been created with Firebase credentials. Add your OpenAI API key:

```bash
# Edit .env and add:
OPENAI_API_KEY=sk-your-actual-openai-api-key-here
```

Get your OpenAI API key from: https://platform.openai.com/api-keys

### 3. Initialize Firebase Project

```bash
firebase login
firebase init
```

Select:
- **Firestore**: Use existing `firestore.rules` and `firestore.indexes.json`
- **Functions**: Use existing `functions/` directory, TypeScript
- **Emulators**: Auth, Functions, Firestore, Hosting (optional)

When prompted for project, select: `helpdesk-ai-1e028`

### 4. Seed Knowledge Base Articles

```bash
cd scripts
yarn install
yarn seed-kb
cd ..
```

This will populate Firestore with 20+ IT helpdesk KB articles.

**Note**: For local development with emulators, you'll need to seed again after each emulator restart (data doesn't persist by default).

### 5. Update Metrics Allowlist

Edit `shared/allowlist.ts` to add your email:

```typescript
export const METRICS_ALLOWLIST: string[] = [
  'your-email@example.com',  // Add your email here
  'admin@example.com',
];
```

Then rebuild functions:

```bash
cd functions
yarn build
cd ..
```

## Running Locally

### Option A: Run Everything (Recommended)

**Terminal 1 - Start Firebase Emulators:**
```bash
firebase emulators:start
```

Emulator UI will be available at: http://localhost:4000

**Terminal 2 - Start Client Dev Server:**
```bash
yarn dev:client
```

Client will be available at: http://localhost:3000

### Option B: Individual Commands

**Client only:**
```bash
yarn workspace client dev
```

**Functions only (with emulator):**
```bash
yarn workspace functions serve
```

**Build functions:**
```bash
yarn workspace functions build
```

**Watch functions (auto-rebuild):**
```bash
yarn workspace functions build:watch
```

## First-Time Setup Checklist

After running the emulators and client:

1. **Open client**: http://localhost:3000
2. **Sign in with Google**: Use any email (emulator auto-creates users)
3. **Seed KB articles**: Run `cd scripts && yarn seed-kb` (if not done)
4. **Test chat**: Ask "How do I reset my password?"
5. **Create ticket**: Say "I need help with my laptop"
6. **Check metrics**: Navigate to /metrics (if your email is allowlisted)

## Emulator Ports

- **Emulator UI**: http://localhost:4000
- **Auth Emulator**: http://localhost:9099
- **Functions Emulator**: http://localhost:5001
- **Firestore Emulator**: http://localhost:8080
- **Client Dev Server**: http://localhost:3000

## Features Walkthrough

### 1. Chat with KB Retrieval

The chatbot uses KB-Lite retrieval with keyword matching:

1. User sends message: "VPN not connecting"
2. System retrieves top 3 KB articles based on keyword overlap
3. OpenAI generates response using KB article content
4. Response includes troubleshooting steps from KB

**Try these queries:**
- "How do I reset my password?"
- "My printer is not working"
- "Email not syncing on mobile"
- "Laptop running slow"
- "Can't access shared drive"

### 2. Ticket Management

**Create Ticket:**
- Say: "I need to escalate this issue"
- Or: "Create a ticket for my laptop problem"
- Ticket number (TKT-000001) appears in chat with green card

**Check Status:**
- Say: "What's the status of ticket TKT-000001?"
- Shows: ticket number, status, category, priority, issue summary

**Close Ticket:**
- Say: "Close ticket TKT-000001"
- Ticket status updated to "resolved"

### 3. Metrics Dashboard

Only users in `shared/allowlist.ts` can access metrics.

Navigate to: http://localhost:3000/metrics

**Displays:**
- Avg Response Time (latency of OpenAI calls)
- Resolution Rate (% of tickets closed)
- User Satisfaction (avg rating from feedback)
- Ticket Creation Rate (% of conversations that created tickets)
- Activity Overview (totals)
- Performance Insights (progress bars)

### 4. Intent Detection

The system detects user intent via OpenAI:

- **TROUBLESHOOT**: "My computer won't turn on"
- **FAQ**: "How do I install software?"
- **CREATE_TICKET**: "I need urgent help"
- **TICKET_STATUS**: "Check status of ticket TKT-000001"
- **CLOSE_TICKET**: "Close my ticket"
- **ESCALATE**: "Please escalate this issue"

## Testing

Run the full smoke test checklist:

```bash
# See SMOKE_TEST.md for comprehensive test scenarios
```

**Quick Smoke Test:**
1. Sign in with Google
2. Ask: "How do I reset my password?" → Should return KB-based answer
3. Say: "Create a ticket" → Should create ticket and show ticket card
4. Say: "Status of ticket TKT-000001" → Should show ticket details
5. Say: "Close ticket TKT-000001" → Should mark as resolved
6. Go to /metrics → Should show dashboard (if allowlisted)

## Development Tips

### Hot Reload

- **Client**: Changes auto-reload via Vite HMR
- **Functions**: Run `yarn workspace functions build:watch` in separate terminal

### View Firestore Data

Open Emulator UI: http://localhost:4000
- Navigate to Firestore tab
- Explore collections: conversations, tickets, kb_articles, feedback

### View Function Logs

Function logs appear in the terminal running `firebase emulators:start`

Watch for:
- "Loading KB articles into memory..." (on cold start)
- "Intent detected: TROUBLESHOOT" (per message)
- "Metrics requested by [email]"

### Debugging

**Client errors:**
- Open browser DevTools Console
- Check Network tab for failed API calls

**Function errors:**
- Check emulator terminal logs
- Error stack traces appear inline
- Use `functions.logger.info()` for debugging

**Firestore rules errors:**
- Check emulator logs for "permission denied"
- Test rules in Emulator UI > Firestore > Rules tab

### Reset Emulator Data

Emulator data is ephemeral by default:
- Stop emulators (Ctrl+C)
- Restart: `firebase emulators:start`
- Re-seed KB: `cd scripts && yarn seed-kb`

To persist data:
```bash
firebase emulators:start --export-on-exit=./emulator-data --import=./emulator-data
```

## Troubleshooting

### "Cannot find module 'openai'"
```bash
cd functions
yarn install
```

### "OpenAI API key not configured"
Add `OPENAI_API_KEY` to `.env` file and restart emulators.

### "Permission denied" on metrics
Add your email to `shared/allowlist.ts` and rebuild functions:
```bash
cd functions && yarn build
```

### KB articles not found
Run the seeder script:
```bash
cd scripts && yarn seed-kb
```

### Functions not updating
Rebuild after changes:
```bash
cd functions && yarn build
```
Then restart emulators.

### Client TypeScript errors
```bash
cd client
yarn install
```

### Port already in use
Kill processes on ports 3000, 4000, 5001, 8080, 9099:
```bash
lsof -ti:3000 | xargs kill -9
```

## Architecture Highlights

### KB-Lite Retrieval

Simple but effective keyword-based retrieval:
1. All KB articles loaded into memory on function cold start
2. User query tokenized (split on whitespace)
3. Score each article by keyword overlap
4. Return top 3 articles to OpenAI as context
5. No embeddings or vector DB needed

### Intent Detection

OpenAI structured output with JSON mode:
```typescript
{
  "intent": "CREATE_TICKET",
  "confidence": 0.9,
  "category": "Hardware",
  "entities": {
    "urgency": "high"
  }
}
```

### Ticket Numbering

Sequential counter with Firestore transaction:
- Counter stored in `counters/tickets` document
- Atomic increment ensures no duplicates
- Format: `TKT-000001`, `TKT-000002`, etc.

### Metrics Calculation

Real-time aggregation (not pre-computed):
- Scans all conversations, tickets, feedback
- Calculates averages and percentages on-the-fly
- Good for prototype; use cron aggregation for production

## Performance Considerations

- **KB Cache**: Loaded once per warm instance, reused across requests
- **Response Time**: 2-5s typical (mostly OpenAI API latency)
- **Firestore Reads**: Metrics endpoint reads all data (not scalable to 100k+ docs)
- **Cold Starts**: First request after deploy takes 5-10s

## Security

### Client-Side Protection
- Metrics page checks allowlist before rendering
- Purely cosmetic; real enforcement is server-side

### Server-Side Enforcement
- `getMetricsSummary` function checks `context.auth.token.email` against allowlist
- Returns "permission-denied" error if not allowlisted

### Firestore Rules
- Users can only read/write their own data
- KB articles are read-only
- Counters and metrics are server-only

## Future Enhancements

- [ ] Add conversation history view
- [ ] Implement feedback submission UI
- [ ] Add admin panel for KB article management
- [ ] Implement real-time ticket updates with Firestore listeners
- [ ] Add file attachment support for tickets
- [ ] Implement email notifications for ticket updates
- [ ] Add metrics cron job for daily aggregation
- [ ] Implement rate limiting on functions
- [ ] Add unit and integration tests
- [ ] Set up CI/CD pipeline
- [ ] Add analytics tracking
- [ ] Implement audit logs

## Deployment

**DO NOT DEPLOY** without proper configuration and testing.

When ready to deploy to production:

1. **Configure Production Firebase Project**
2. **Set Environment Secrets** (OpenAI API key)
3. **Update Firestore Indexes** (deploy indexes first)
4. **Deploy Firestore Rules**
5. **Deploy Functions**
6. **Deploy Hosting** (client build)

See `scripts/deploy.sh` for deployment script.

## Support

For issues or questions:
- Check `SMOKE_TEST.md` for test scenarios
- Review function logs in emulator
- Check Firestore data in emulator UI
- Verify `.env` configuration

## License

MIT

---

**Happy Testing!** Run through `SMOKE_TEST.md` to verify all features work correctly.
