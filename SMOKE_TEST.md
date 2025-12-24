# Smoke Test Checklist

Complete this checklist after setting up the local environment to ensure all features work correctly.

## Prerequisites

- [ ] All dependencies installed (`yarn install` in root)
- [ ] Firebase emulators running (`firebase emulators:start`)
- [ ] Client running (`yarn dev:client`)
- [ ] KB articles seeded (`cd scripts && yarn seed-kb`)
- [ ] OpenAI API key configured in `.env`

## Test Suite

### 1. Authentication & Access Control

#### Google Sign-In
- [ ] Open http://localhost:3000
- [ ] Click "Sign In with Google"
- [ ] Successfully sign in (emulator will auto-create test user)
- [ ] Verify user email displays in header
- [ ] Verify "Sign Out" button appears

#### Sign Out
- [ ] Click "Sign Out" button
- [ ] Verify returned to signed-out state
- [ ] Verify chat page shows "Please sign in" message
- [ ] Verify metrics page shows "Please sign in" message

### 2. Chat Functionality

#### Basic Chat Flow
- [ ] Sign in with Google
- [ ] Navigate to Chat page (/)
- [ ] Type message: "How do I reset my password?"
- [ ] Click Send
- [ ] Verify message appears in chat as user bubble (blue)
- [ ] Verify loading indicator shows (three bouncing dots)
- [ ] Verify assistant response appears (gray bubble)
- [ ] Verify response contains password reset instructions from KB

#### KB-Lite Retrieval
Test different queries to verify KB retrieval:
- [ ] Ask: "VPN not connecting" → Should retrieve VPN article
- [ ] Ask: "Printer issues" → Should retrieve printer article
- [ ] Ask: "Outlook not syncing" → Should retrieve email sync article
- [ ] Ask: "Laptop is slow" → Should retrieve performance article
- [ ] Verify responses reference KB article content

#### Conversation Persistence
- [ ] Send multiple messages in conversation
- [ ] Verify conversation ID maintained (check browser console/network)
- [ ] Verify context maintained across messages
- [ ] Test follow-up questions work correctly

### 3. Ticket Workflows

#### Create Ticket
- [ ] In chat, type: "I need to escalate this issue"
- [ ] Or: "Create a ticket for my laptop problem"
- [ ] Send message
- [ ] Verify ticket creation response appears
- [ ] Verify green ticket card displays below message
- [ ] Verify ticket number format: TKT-000001
- [ ] Verify ticket shows status "open"
- [ ] Check Firestore emulator (http://localhost:4000)
  - [ ] Verify ticket exists in `tickets` collection
  - [ ] Verify ticket has: ticketNo, uid, category, priority, status, issueSummary

#### Check Ticket Status
- [ ] Note the ticket number from previous test (e.g., TKT-000001)
- [ ] Ask: "What's the status of ticket TKT-000001?"
- [ ] Verify response shows ticket details:
  - [ ] Ticket number
  - [ ] Status
  - [ ] Category
  - [ ] Priority
  - [ ] Issue summary
  - [ ] Created date

#### Check Status Without Ticket Number
- [ ] Ask: "Check my ticket status"
- [ ] Verify bot asks for ticket number

#### Close Ticket
- [ ] Ask: "Close ticket TKT-000001"
- [ ] Verify confirmation message
- [ ] Check Firestore emulator
  - [ ] Verify ticket status changed to "resolved"
  - [ ] Verify resolvedAt timestamp added

#### Ticket Ownership
- [ ] Try to check status of non-existent ticket: "Status of TKT-999999"
- [ ] Verify error message: "couldn't find ticket"

### 4. Intent Detection

Test various intents are correctly detected:

#### TROUBLESHOOT
- [ ] "My wifi keeps disconnecting" → Should provide troubleshooting steps
- [ ] "Can't print from my laptop" → Should provide printer troubleshooting
- [ ] "Email not working" → Should provide email troubleshooting

#### FAQ
- [ ] "How do I install software?" → Should explain self-service portal
- [ ] "What is two-factor authentication?" → Should explain 2FA
- [ ] "How do I set up VPN?" → Should provide VPN setup steps

#### CREATE_TICKET
- [ ] "I need help urgently" → Should create ticket (high priority)
- [ ] "This is not working, please escalate" → Should create ticket
- [ ] "Can someone look at this?" → Should create ticket

#### Multiple Tickets
- [ ] Create 3 different tickets in same conversation
- [ ] Verify each gets unique ticket number (TKT-000001, TKT-000002, TKT-000003)
- [ ] Verify counter increments correctly in Firestore

### 5. Metrics Dashboard

#### Access Control - Unauthorized User
- [ ] Sign in with an email NOT in `shared/allowlist.ts`
- [ ] Navigate to Metrics page (/metrics)
- [ ] Verify "Access Denied" message displays
- [ ] Verify your email shown in error message

#### Access Control - Authorized User
- [ ] Add your test email to `shared/allowlist.ts`:
  ```typescript
  export const METRICS_ALLOWLIST: string[] = [
    'your-test-email@example.com',
    'admin@example.com',
  ];
  ```
- [ ] Rebuild functions: `cd functions && yarn build`
- [ ] Restart emulators
- [ ] Sign in with authorized email
- [ ] Navigate to Metrics page
- [ ] Verify metrics dashboard loads without errors

#### Metrics Display
- [ ] Verify all metric cards display:
  - [ ] Avg Response Time (in ms and seconds)
  - [ ] Resolution Rate (percentage)
  - [ ] User Satisfaction (rating out of 5)
  - [ ] Ticket Creation Rate (percentage)
- [ ] Verify Activity Overview section shows:
  - [ ] Total Conversations
  - [ ] Total Messages
  - [ ] Total Tickets
  - [ ] Total Feedback
- [ ] Verify Performance Insights section shows:
  - [ ] Progress bars for all metrics
  - [ ] Correct percentages

#### Metrics Calculation
After creating test data:
- [ ] Create 2 conversations with 4 messages each
- [ ] Create 2 tickets, close 1 of them
- [ ] Reload metrics page
- [ ] Verify counts:
  - [ ] Total Conversations: 2
  - [ ] Total Messages: ~8-10
  - [ ] Total Tickets: 2
  - [ ] Resolution Rate: 50%
  - [ ] Ticket Creation Rate: 100% (2 tickets / 2 conversations)

### 6. Data Persistence (Firestore)

Open Firebase Emulator UI (http://localhost:4000) and verify data:

#### Conversations Collection
- [ ] Navigate to Firestore tab
- [ ] Find `conversations` collection
- [ ] Verify conversation documents have:
  - [ ] uid (matches signed-in user)
  - [ ] createdAt timestamp
- [ ] Open messages subcollection
  - [ ] Verify user messages have: role="user", content, createdAt
  - [ ] Verify assistant messages have: role="assistant", content, createdAt, latencyMs, outcome

#### Tickets Collection
- [ ] Find `tickets` collection
- [ ] Verify ticket documents have:
  - [ ] ticketNo (format: TKT-XXXXXX)
  - [ ] uid
  - [ ] issueSummary
  - [ ] category
  - [ ] priority (low/medium/high)
  - [ ] status (open/in_progress/resolved)
  - [ ] createdAt
  - [ ] resolvedAt (if closed)

#### KB Articles Collection
- [ ] Find `kb_articles` collection
- [ ] Verify 20+ articles exist
- [ ] Open one article and verify fields:
  - [ ] title
  - [ ] category
  - [ ] keywords (array)
  - [ ] content
  - [ ] updatedAt

#### Counters Collection
- [ ] Find `counters` collection
- [ ] Verify `tickets` document exists
- [ ] Verify `count` field increments with each new ticket

### 7. Error Handling

#### Network Errors
- [ ] Stop Firebase emulators
- [ ] Try sending a chat message
- [ ] Verify error message displays in chat
- [ ] Restart emulators
- [ ] Verify chat works again

#### Invalid Data
- [ ] Try to close ticket with invalid format: "Close ticket ABC123"
- [ ] Verify appropriate error or clarification message
- [ ] Try to check status without signing in
- [ ] Verify authentication error

#### OpenAI API Errors
- [ ] Set invalid OpenAI API key in `.env`
- [ ] Restart functions (rebuild and restart emulator)
- [ ] Try sending message
- [ ] Verify error handling (check function logs)
- [ ] Restore correct API key
- [ ] Verify chat works again

### 8. UI/UX

#### Mobile Responsiveness
- [ ] Open DevTools, toggle device toolbar
- [ ] Test on iPhone SE (375px)
- [ ] Test on iPad (768px)
- [ ] Verify chat bubbles stack properly
- [ ] Verify input composer stays fixed at bottom
- [ ] Verify ticket cards display correctly
- [ ] Verify metrics dashboard responsive grid

#### Chat Experience
- [ ] Send long message (200+ characters)
- [ ] Verify text wraps correctly in bubble
- [ ] Verify scroll to bottom works
- [ ] Send rapid messages (5+ in a row)
- [ ] Verify loading states don't conflict
- [ ] Verify messages appear in correct order

#### Visual Polish
- [ ] Verify consistent colors (blue for user, gray for assistant)
- [ ] Verify shadows on cards
- [ ] Verify hover states on buttons
- [ ] Verify disabled states work (Send button when empty input)
- [ ] Verify loading animations smooth

### 9. Functions Logs

Monitor Firebase Emulator function logs:

- [ ] Open terminal running emulators
- [ ] Watch for function execution logs
- [ ] Verify no error stack traces
- [ ] Verify logs show:
  - [ ] "Loading KB articles into memory..." (on cold start)
  - [ ] "Intent detected: TROUBLESHOOT" (or other intents)
  - [ ] "Metrics requested by [email]"

### 10. Security & Rules

#### Firestore Rules
- [ ] Try to read another user's conversation (would need 2 test users)
- [ ] Verify Firestore rules prevent access
- [ ] Try to write to `kb_articles` from client
- [ ] Verify write denied (read-only for clients)
- [ ] Try to read/write to `counters`
- [ ] Verify access denied (server-only)

#### Function Authorization
- [ ] Sign out
- [ ] Open browser console
- [ ] Try to call function manually:
  ```javascript
  firebase.functions().httpsCallable('chatMessage')({ messageText: 'test' })
  ```
- [ ] Verify unauthenticated error

## Performance Checks

### Response Times
- [ ] Send message and measure response time
- [ ] Typical response: 2-5 seconds (with OpenAI call)
- [ ] Check metrics page for avg latency
- [ ] Verify latency is reasonable (<10s)

### KB Loading
- [ ] Check function logs for "Loading KB articles" message
- [ ] Should only appear on cold start
- [ ] Subsequent requests should use cached KB
- [ ] Verify no repeated loading

## Final Verification

- [ ] All tests above pass
- [ ] No console errors in browser
- [ ] No error stack traces in function logs
- [ ] Data persists correctly in Firestore
- [ ] UI is responsive and polished
- [ ] Metrics calculate correctly

## Common Issues & Fixes

### Issue: "Cannot find module 'openai'"
**Fix**: Run `cd functions && yarn install`

### Issue: "OpenAI API key not configured"
**Fix**: Add `OPENAI_API_KEY=sk-...` to `.env` file

### Issue: "Permission denied" on metrics
**Fix**: Add your email to `shared/allowlist.ts` and rebuild functions

### Issue: KB articles not found
**Fix**: Run `cd scripts && yarn install && yarn seed-kb`

### Issue: Functions not updating
**Fix**: Rebuild functions: `cd functions && yarn build` and restart emulators

### Issue: Client TypeScript errors
**Fix**: Run `cd client && yarn install` and restart dev server

---

## Test Results

Date: ________________

Tester: ________________

Passed: _____ / 80+ checks

Notes:
______________________________________________________
______________________________________________________
______________________________________________________
