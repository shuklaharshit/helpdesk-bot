import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import OpenAI from 'openai';
import { isAllowedForMetrics } from '../../shared/allowlist';
import { defineSecret } from 'firebase-functions/params';

admin.initializeApp();
const db = admin.firestore();

// Secrets
const OPENAI_API_KEY = defineSecret('OPENAI_API_KEY');

// Initialize OpenAI lazily to avoid errors during deployment analysis
let openaiClient: OpenAI | null = null;
function getOpenAI(): OpenAI {
  if (!openaiClient) {
    const apiKey = (OPENAI_API_KEY.value() || process.env.OPENAI_API_KEY || '').trim();
    if (!apiKey) {
      throw new functions.https.HttpsError('failed-precondition', 'OPENAI_API_KEY is not configured');
    }

    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
}

// KB-Lite: In-memory cache of KB articles per warm instance
let kbCache: Array<{
  id: string;
  title: string;
  category: string;
  keywords: string[];
  content: string;
}> | null = null;

async function loadKBCache() {
  if (kbCache !== null) {
    return kbCache;
  }

  functions.logger.info('Loading KB articles into memory...');
  const snapshot = await db.collection('kb_articles').get();
  kbCache = snapshot.docs.map((doc) => ({
    id: doc.id,
    title: doc.data().title,
    category: doc.data().category,
    keywords: doc.data().keywords || [],
    content: doc.data().content,
  }));
  functions.logger.info(`Loaded ${kbCache.length} KB articles`);
  return kbCache;
}

// KB-Lite retrieval: Simple keyword overlap scoring
function retrieveKBArticles(query: string, topK: number = 3) {
  if (!kbCache || kbCache.length === 0) {
    return [];
  }

  const queryTokens = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const scored = kbCache.map((article) => {
    const allText = `${article.title} ${article.keywords.join(' ')} ${article.content}`.toLowerCase();
    const score = queryTokens.reduce((acc, token) => {
      return acc + (allText.includes(token) ? 1 : 0);
    }, 0);
    return { article, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.article);
}

// Generate ticket number
async function generateTicketNumber(): Promise<string> {
  const counterRef = db.collection('counters').doc('tickets');
  const result = await db.runTransaction(async (transaction) => {
    const doc = await transaction.get(counterRef);
    const currentCount = doc.exists ? doc.data()!.count : 0;
    const newCount = currentCount + 1;
    transaction.set(counterRef, { count: newCount }, { merge: true });
    return newCount;
  });
  return `TKT-${String(result).padStart(6, '0')}`;
}

// Intent detection via OpenAI
interface IntentResult {
  intent: 'TROUBLESHOOT' | 'FAQ' | 'CREATE_TICKET' | 'TICKET_STATUS' | 'CLOSE_TICKET' | 'ESCALATE';
  confidence: number;
  category?: string;
  entities?: {
    ticketNo?: string;
    device?: string;
    app?: string;
    urgency?: 'low' | 'medium' | 'high';
  };
}

async function detectIntent(messageText: string, conversationHistory: any[]): Promise<IntentResult> {
  const systemPrompt = `You are an IT helpdesk assistant. Analyze user messages and determine their intent.

Intents:
- TROUBLESHOOT: User has a technical issue and needs step-by-step help
- FAQ: User is asking a general question
- CREATE_TICKET: User needs to create a support ticket or escalate an issue
- TICKET_STATUS: User is asking about an existing ticket status
- CLOSE_TICKET: User wants to close/resolve their ticket
- ESCALATE: Issue is urgent or user specifically requests escalation

Categories (for tickets):
- Account Access, Network, Email, Software, Hardware, Performance, File Access, Communication, Security, Permissions, Mobile

Respond with JSON only:
{
  "intent": "TROUBLESHOOT",
  "confidence": 0.9,
  "category": "Network",
  "entities": {
    "ticketNo": "TKT-000123",
    "device": "laptop",
    "app": "Outlook",
    "urgency": "medium"
  }
}`;

  const messages: any[] = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory.slice(-6).map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content,
    })),
    { role: 'user', content: messageText },
  ];

  const response = await getOpenAI().chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    response_format: { type: 'json_object' },
    temperature: 0.3,
  });

  const result = JSON.parse(response.choices[0].message.content || '{}');
  return result as IntentResult;
}

// Generate response based on intent and KB articles
async function generateResponse(
  intent: IntentResult,
  messageText: string,
  kbArticles: any[],
  conversationHistory: any[],
  ticketData?: any
): Promise<string> {
  let systemPrompt = `You are a professional IT helpdesk assistant. Be helpful, concise, and professional.`;

  if (intent.intent === 'TROUBLESHOOT' || intent.intent === 'FAQ') {
    if (kbArticles.length > 0) {
      systemPrompt += `\n\nUse these approved internal IT knowledge base articles to help the user:\n\n`;
      kbArticles.forEach((article, idx) => {
        systemPrompt += `Article ${idx + 1}: ${article.title}\nCategory: ${article.category}\n${article.content}\n\n`;
      });
      systemPrompt += `\nProvide clear, step-by-step instructions based on these articles. If the issue isn't covered, ask clarifying questions or suggest creating a ticket.`;
    }
  }

  if (ticketData) {
    systemPrompt += `\n\nTicket Information:\nTicket #: ${ticketData.ticketNo}\nStatus: ${ticketData.status}\nIssue: ${ticketData.issueSummary}\nCreated: ${ticketData.createdAt}`;
  }

  const messages: any[] = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory.slice(-8).map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content,
    })),
    { role: 'user', content: messageText },
  ];

  const response = await getOpenAI().chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    temperature: 0.7,
    max_tokens: 500,
  });

  return response.choices[0].message.content || 'I apologize, but I encountered an error generating a response. Please try again.';
}

interface ChatMessageRequest {
  conversationId?: string;
  messageText: string;
}

interface ChatMessageResponse {
  conversationId: string;
  response: string;
  ticket?: {
    ticketNo: string;
    status: string;
    issueSummary: string;
  };
}

export const chatMessage = functions
  .runWith({
    secrets: [OPENAI_API_KEY],
  })
  .https.onCall(
  async (data: ChatMessageRequest, context): Promise<ChatMessageResponse> => {
    const startTime = Date.now();

    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }

    const { conversationId, messageText } = data;
    const userId = context.auth.uid;

    if (!messageText || messageText.trim().length === 0) {
      throw new functions.https.HttpsError('invalid-argument', 'Message text is required');
    }

    // Load KB cache
    await loadKBCache();

    // Get or create conversation
    let convId = conversationId;
    let conversationRef;

    if (!convId) {
      conversationRef = db.collection('conversations').doc();
      convId = conversationRef.id;
      await conversationRef.set({
        uid: userId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    } else {
      conversationRef = db.collection('conversations').doc(convId);
      const convDoc = await conversationRef.get();
      if (!convDoc.exists || convDoc.data()!.uid !== userId) {
        throw new functions.https.HttpsError('permission-denied', 'Invalid conversation');
      }
    }

    // Save user message
    const userMessageRef = conversationRef.collection('messages').doc();
    await userMessageRef.set({
      role: 'user',
      content: messageText,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Get conversation history
    const historySnapshot = await conversationRef
      .collection('messages')
      .orderBy('createdAt', 'asc')
      .limit(20)
      .get();
    const conversationHistory = historySnapshot.docs.map((doc) => ({
      role: doc.data().role,
      content: doc.data().content,
    }));

    // Detect intent
    const intent = await detectIntent(messageText, conversationHistory);
    functions.logger.info(`Intent detected: ${intent.intent} (confidence: ${intent.confidence})`);

    let responseText = '';
    let ticketInfo = null;
    let outcome = intent.intent;

    // Route based on intent
    switch (intent.intent) {
      case 'CREATE_TICKET':
      case 'ESCALATE': {
        const ticketNo = await generateTicketNumber();
        const category = intent.category || 'General';
        const priority = intent.entities?.urgency === 'high' ? 'high' : intent.entities?.urgency === 'low' ? 'low' : 'medium';

        const ticketRef = db.collection('tickets').doc();
        const ticketData = {
          ticketNo,
          uid: userId,
          issueSummary: messageText.slice(0, 200),
          category,
          priority,
          status: 'open',
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updates: [],
        };

        await ticketRef.set(ticketData);

        ticketInfo = {
          ticketNo,
          status: 'open',
          issueSummary: messageText.slice(0, 200),
        };

        responseText = `I've created a support ticket for you.\n\n**Ticket #${ticketNo}**\nStatus: Open\nCategory: ${category}\nPriority: ${priority}\n\nOur support team will review this and get back to you within ${
          priority === 'high' ? '4 hours' : priority === 'medium' ? '24 hours' : '48 hours'
        }. You can check the status of your ticket anytime by asking "What's the status of ticket ${ticketNo}?"`;
        break;
      }

      case 'TICKET_STATUS': {
        const ticketNo = intent.entities?.ticketNo;
        if (!ticketNo) {
          responseText = "I'd be happy to check your ticket status. Could you please provide your ticket number? It should look like TKT-000123.";
        } else {
          const ticketsSnapshot = await db
            .collection('tickets')
            .where('ticketNo', '==', ticketNo)
            .where('uid', '==', userId)
            .limit(1)
            .get();

          if (ticketsSnapshot.empty) {
            responseText = `I couldn't find ticket ${ticketNo} in your account. Please verify the ticket number or create a new ticket if you need assistance.`;
          } else {
            const ticketDoc = ticketsSnapshot.docs[0];
            const ticket = ticketDoc.data();
            ticketInfo = {
              ticketNo: ticket.ticketNo,
              status: ticket.status,
              issueSummary: ticket.issueSummary,
            };
            const createdAt = ticket.createdAt?.toDate ? ticket.createdAt.toDate().toLocaleDateString() : 'Unknown';
            responseText = `**Ticket #${ticket.ticketNo}**\n\nStatus: ${ticket.status}\nCategory: ${ticket.category}\nPriority: ${ticket.priority}\nCreated: ${createdAt}\nIssue: ${ticket.issueSummary}\n\n${
              ticket.status === 'open' ? 'Your ticket is being reviewed by our support team.' : ticket.status === 'in_progress' ? 'A technician is actively working on your issue.' : 'This ticket has been resolved.'
            }`;
          }
        }
        break;
      }

      case 'CLOSE_TICKET': {
        const ticketNo = intent.entities?.ticketNo;
        if (!ticketNo) {
          responseText = "Which ticket would you like to close? Please provide the ticket number (e.g., TKT-000123).";
        } else {
          const ticketsSnapshot = await db
            .collection('tickets')
            .where('ticketNo', '==', ticketNo)
            .where('uid', '==', userId)
            .limit(1)
            .get();

          if (ticketsSnapshot.empty) {
            responseText = `I couldn't find ticket ${ticketNo} in your account. Please verify the ticket number.`;
          } else {
            const ticketDoc = ticketsSnapshot.docs[0];
            await ticketDoc.ref.update({
              status: 'resolved',
              resolvedAt: admin.firestore.FieldValue.serverTimestamp(),
            });
            responseText = `I've marked ticket ${ticketNo} as resolved. Thank you for using the helpdesk! If you need further assistance, feel free to reach out anytime.`;
          }
        }
        break;
      }

      case 'TROUBLESHOOT':
      case 'FAQ':
      default: {
        // Retrieve KB articles
        const kbArticles = retrieveKBArticles(messageText, 3);
        responseText = await generateResponse(intent, messageText, kbArticles, conversationHistory);
        break;
      }
    }

    // Save assistant message
    const assistantMessageRef = conversationRef.collection('messages').doc();
    const latencyMs = Date.now() - startTime;
    await assistantMessageRef.set({
      role: 'assistant',
      content: responseText,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      latencyMs,
      outcome,
    });

    return {
      conversationId: convId,
      response: responseText,
      ticket: ticketInfo || undefined,
    };
  }
);

interface FeedbackRequest {
  conversationId: string;
  rating: number;
  comment?: string;
}

interface FeedbackResponse {
  success: boolean;
}

export const submitFeedback = functions.https.onCall(
  async (data: FeedbackRequest, context): Promise<FeedbackResponse> => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }

    const { conversationId, rating, comment } = data;
    const userId = context.auth.uid;

    if (!conversationId || rating === undefined) {
      throw new functions.https.HttpsError('invalid-argument', 'Conversation ID and rating are required');
    }

    if (rating < 1 || rating > 5) {
      throw new functions.https.HttpsError('invalid-argument', 'Rating must be between 1 and 5');
    }

    // Verify conversation belongs to user
    const convDoc = await db.collection('conversations').doc(conversationId).get();
    if (!convDoc.exists || convDoc.data()!.uid !== userId) {
      throw new functions.https.HttpsError('permission-denied', 'Invalid conversation');
    }

    await db.collection('feedback').add({
      uid: userId,
      conversationId,
      rating,
      comment: comment || null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    functions.logger.info(`Feedback submitted: rating=${rating}, conversationId=${conversationId}`);

    return { success: true };
  }
);

interface MetricsSummary {
  avgLatencyMs: number;
  resolutionRate: number;
  ticketCreatedRate: number;
  avgRating: number;
  totalConversations: number;
  totalMessages: number;
  totalTickets: number;
  totalFeedback: number;
}

export const getMetricsSummary = functions.https.onCall(
  async (data, context): Promise<MetricsSummary> => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
    }

    const userEmail = context.auth.token.email;
    if (!userEmail || !isAllowedForMetrics(userEmail)) {
      throw new functions.https.HttpsError('permission-denied', 'Not authorized to view metrics');
    }

    functions.logger.info(`Metrics requested by ${userEmail}`);

    // Aggregate metrics
    const [conversationsSnapshot, ticketsSnapshot, feedbackSnapshot] = await Promise.all([
      db.collection('conversations').get(),
      db.collection('tickets').get(),
      db.collection('feedback').get(),
    ]);

    const totalConversations = conversationsSnapshot.size;
    let totalMessages = 0;
    let totalLatency = 0;
    let latencyCount = 0;

    // Calculate message stats
    for (const convDoc of conversationsSnapshot.docs) {
      const messagesSnapshot = await convDoc.ref.collection('messages').get();
      totalMessages += messagesSnapshot.size;

      messagesSnapshot.docs.forEach((msgDoc) => {
        const msg = msgDoc.data();
        if (msg.latencyMs) {
          totalLatency += msg.latencyMs;
          latencyCount++;
        }
      });
    }

    const avgLatencyMs = latencyCount > 0 ? Math.round(totalLatency / latencyCount) : 0;

    // Calculate ticket stats
    const totalTickets = ticketsSnapshot.size;
    const resolvedTickets = ticketsSnapshot.docs.filter((doc) => doc.data().status === 'resolved').length;
    const resolutionRate = totalTickets > 0 ? (resolvedTickets / totalTickets) * 100 : 0;
    const ticketCreatedRate = totalConversations > 0 ? (totalTickets / totalConversations) * 100 : 0;

    // Calculate feedback stats
    const totalFeedback = feedbackSnapshot.size;
    const totalRating = feedbackSnapshot.docs.reduce((sum, doc) => sum + (doc.data().rating || 0), 0);
    const avgRating = totalFeedback > 0 ? totalRating / totalFeedback : 0;

    return {
      avgLatencyMs,
      resolutionRate: Math.round(resolutionRate * 10) / 10,
      ticketCreatedRate: Math.round(ticketCreatedRate * 10) / 10,
      avgRating: Math.round(avgRating * 10) / 10,
      totalConversations,
      totalMessages,
      totalTickets,
      totalFeedback,
    };
  }
);
