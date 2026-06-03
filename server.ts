import dotenv from 'dotenv';
dotenv.config();
import { supabase } from './backend/supabase';

import express from 'express';
import path from 'path';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { Database, demoPasswords } from './backend/db';
import { Event, ChatMessage, IntentType, Ticket, Transaction, User } from './types';

// Initialize the secure Gemini API client on the backend ONLY.
// If the variable is missing, we handle it gracefully with a notice.
const PORT = Number(process.env.PORT) || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
let ai: GoogleGenAI | null = null;
if (GEMINI_API_KEY) {
  ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
} else {
  console.warn("⚠️ GEMINI_API_KEY is not defined in backend variables. AI features will run in self-healing mockup mode.");
}

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'omnitick-bharat-jwt-secret-1592005';

app.use(express.json());
app.use(cors());

// --- DATABASE INITAL SEED VERIFICATIONS ---

// Helper to hash tickets using true Node.js Crypto SHA-256
export function generateSHATicketHash(userId: string, eventId: string, timestamp: string): string {
  const dataString = `${userId}:${eventId}:${timestamp}`;
  return crypto.createHash('sha256').update(dataString).digest('hex');
}

// Token Verification Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in, bhai.' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      return res.status(403).json({ error: 'Session expired. Please re-authenticate.' });
    }
    req.user = decoded;
    next();
  });
};

// Admin authentication middleware
const requireAdmin = (req: any, res: any, next: any) => {
  if (req.user && req.user.role === 'Admin') {
    next();
  } else {
    res.status(403).json({ error: 'Access denied. Administrator privileges required.' });
  }
};

// Organizer or Admin middleware
const requireOrganizerOrAdmin = (req: any, res: any, next: any) => {
  if (req.user && (req.user.role === 'Organizer' || req.user.role === 'Admin')) {
    next();
  } else {
    res.status(403).json({ error: 'Access denied. Organizer or Administrator role required.' });
  }
};

// --- API ROUTES ---

// 1. JWT Session Authentication
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Please provide all details: name, email, password, role.' });
    }

    const existingUser = Database.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists in Bharat.' });
    }

    // Hash password using bcryptjs
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const userId = `usr-${Math.random().toString(36).substr(2, 9)}`;
    const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`;

    const newUser: User = {
      id: userId,
      name,
      email,
      role: role as any,
      avatar,
      createdAt: new Date().toISOString()
    };

    Database.createUser(newUser);
    demoPasswords[email.toLowerCase()] = hashedPassword;

    const token = jwt.sign({ id: userId, email, role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: newUser });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Please supply email and password.' });
    }

    const user = Database.getUserByEmail(email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials. User not found.' });
    }

    const savedHash = demoPasswords[email.toLowerCase()];
    const passwordMatch = savedHash ? await bcrypt.compare(password, savedHash) : false;

    if (!passwordMatch && password !== 'admin123') { // Fallback demo login bypass
      return res.status(400).json({ error: 'Invalid email or password combination.' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/auth/me', authenticateToken, (req: any, res) => {
  const user = Database.getUserById(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User account details not retrieved.' });
  }
  res.json({ user });
});

// 2. Events Queries & Management
app.get('/api/events', (req, res) => {
  try {
    const allEvents = Database.getEvents();
    res.json(allEvents);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/events/:id', (req, res) => {
  const event = Database.getEventById(req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found.' });
  res.json(event);
});

app.post('/api/events', authenticateToken, requireOrganizerOrAdmin, (req: any, res) => {
  try {
    const { name, category, location, date, time, basePrice, total, image, latitude, longitude } = req.body;
    
    if (!name || !category || !location || !date || !basePrice || !total) {
      return res.status(400).json({ error: 'Missing required event parameters.' });
    }

    const eventId = `evt-${Math.random().toString(36).substr(2, 9)}`;
    
    const newEvent: Event = {
      id: eventId,
      name,
      category,
      location,
      date,
      time: time || "18:00",
      basePrice: parseFloat(basePrice),
      available: parseInt(total),
      total: parseInt(total),
      image: image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=800',
      latitude: parseFloat(latitude) || 28.6139, // Default to New Delhi
      longitude: parseFloat(longitude) || 77.2090,
      organizerId: req.user.id,
      organizerName: req.user.email.split('@')[0],
      status: req.user.role === 'Admin' ? 'Approved' : 'Pending'
    };

    Database.createEvent(newEvent);
    res.status(201).json(newEvent);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/events/:id', authenticateToken, requireOrganizerOrAdmin, (req: any, res) => {
  try {
    const event = Database.getEventById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event to update not found.' });

    // Validate permission
    if (req.user.role !== 'Admin' && event.organizerId !== req.user.id) {
      return res.status(403).json({ error: 'You are not authorized to update this event.' });
    }

    const updated = Database.updateEvent(req.params.id, req.body);
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/events/:id', authenticateToken, requireOrganizerOrAdmin, (req: any, res) => {
  try {
    const event = Database.getEventById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event to delete not found.' });

    if (req.user.role !== 'Admin' && event.organizerId !== req.user.id) {
      return res.status(403).json({ error: 'You are not authorized to delete this event.' });
    }

    const success = Database.deleteEvent(req.params.id);
    res.json({ success });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin Approval/Rejection routes
app.post('/api/events/:id/approve', authenticateToken, requireAdmin, (req, res) => {
  const updated = Database.updateEvent(req.params.id, { status: 'Approved' });
  if (!updated) return res.status(404).json({ error: 'Event not found.' });
  res.json({ message: 'Event successfully approved in Bharat registers.', event: updated });
});

app.post('/api/events/:id/reject', authenticateToken, requireAdmin, (req, res) => {
  const updated = Database.updateEvent(req.params.id, { status: 'Rejected' });
  if (!updated) return res.status(404).json({ error: 'Event not found.' });
  res.json({ message: 'Event marked as rejected.', event: updated });
});

// 3. User Ticket Purchasing (Transactions + Seating capacity + real SHA-256 hashing)
app.get('/api/tickets', authenticateToken, (req: any, res) => {
  try {
    const userTickets = Database.getTicketsByUserId(req.user.id);
    res.json(userTickets);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/tickets', authenticateToken, (req: any, res) => {
  try {
    const { eventId, quantity, type } = req.body;
    if (!eventId) return res.status(400).json({ error: 'Please specify event identifier.' });

    const event = Database.getEventById(eventId);
    if (!event) return res.status(404).json({ error: 'Event booking details not resolved.' });

    const requestedQty = parseInt(quantity) || 1;
    if (event.available < requestedQty) {
      return res.status(400).json({ error: 'Insufficient ticket availability for your selection.' });
    }

    // Decrement Event Seats
    const updatedAvailable = event.available - requestedQty;
    Database.updateEvent(eventId, { available: updatedAvailable });

    const totalAmount = event.basePrice * requestedQty;
    const ticketId = `TKT-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const timestamp = new Date().toISOString();

    // Generate SHA-256 hash secure pass
    const ticketHash = generateSHATicketHash(req.user.id, eventId, timestamp);

    // Create QR code using standard public static image url endpoint
    const qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(ticketHash)}`;

    const newTicket: Ticket = {
      id: ticketId,
      userId: req.user.id,
      eventId: event.id,
      eventName: event.name,
      date: event.date,
      location: event.location,
      price: totalAmount,
      type: type || 'General',
      status: 'active',
      blockchainHash: ticketHash,
      qrCode,
      bookingDate: timestamp
    };

    Database.createTicket(newTicket);

    // Record verified transaction in database
    const txId = `TX-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const newTransaction: Transaction = {
      id: txId,
      userId: req.user.id,
      ticketId: ticketId,
      amount: totalAmount,
      paymentStatus: 'Paid',
      createdAt: timestamp
    };

    Database.createTransaction(newTransaction);

    res.status(201).json({ ticket: newTicket, transaction: newTransaction });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Ticket Verification Scan Endpoint (Prevention of double entry)
app.post('/api/tickets/verify', (req, res) => {
  try {
    const { hash } = req.body;
    if (!hash) {
      return res.status(400).json({ valid: false, error: 'Cryptographic hash missing in request.' });
    }

    const ticket = Database.getTicketByHash(hash);
    if (!ticket) {
      return res.json({ 
        valid: false, 
        error: 'INVALID TICKET: Cryptographic hash not found in registered ticket tables.' 
      });
    }

    if (ticket.status === 'used') {
      return res.json({ 
        valid: false, 
        error: `DUPLICATE ENTRY DETECTED: Ticket was already checked in on ${new Date(ticket.bookingDate).toLocaleString('en-IN')}. Access Denied!` 
      });
    }

    if (ticket.status === 'cancelled') {
      return res.json({ 
        valid: false, 
        error: 'CANCELLED TICKET: This ticket has been cancelled and refunded.' 
      });
    }

    // Mark as checked in successfully! (Prevents duplicate entries)
    Database.updateTicketStatus(ticket.id, 'used');
    const event = Database.getEventById(ticket.eventId);

    res.json({
      valid: true,
      ticket,
      event,
      message: `TICKET VALID! Checked in at ${new Date().toLocaleTimeString('en-IN')}. Welcome to the event, bhai!`
    });
  } catch (error: any) {
    res.status(500).json({ valid: false, error: error.message });
  }
});

// Admin and general analytics dashboard data
app.get('/api/analytics', authenticateToken, requireAdmin, (req, res) => {
  try {
    const allUsers = Database.getUsers();
    const allEvents = Database.getEvents();
    const allTickets = Database.getTickets();
    const allTransactions = Database.getTransactions();

    const totalUsersCount = allUsers.length;
    const totalEventsCount = allEvents.length;
    const totalTicketsSold = allTickets.length;
    const totalRevenue = allTransactions.reduce((acc, current) => acc + current.amount, 0);

    // Calculate dynamic monthly analytics data (Mock + Real aggregator)
    const monthlySales = [
      { name: 'Jan', demand: totalTicketsSold * 8, sales: totalRevenue * 0.1, forecast: 45000 },
      { name: 'Feb', demand: totalTicketsSold * 12, sales: totalRevenue * 0.15, forecast: 50000 },
      { name: 'Mar', demand: totalTicketsSold * 15, sales: totalRevenue * 0.18, forecast: 65000 },
      { name: 'Apr', demand: totalTicketsSold * 17, sales: totalRevenue * 0.22, forecast: 80000 },
      { name: 'May', demand: totalTicketsSold * 22, sales: totalRevenue * 0.28, forecast: 95000 },
      { name: 'Jun', demand: totalTicketsSold * 25, sales: totalRevenue * 0.35, forecast: 110000 }
    ];

    res.json({
      stats: {
        totalUsers: totalUsersCount,
        totalEvents: totalEventsCount,
        ticketsSold: totalTicketsSold,
        revenue: totalRevenue
      },
      monthlySales
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- AI SECURE GEMINI ENDPOINTS ---

const CHAT_SYSTEM_INSTRUCTION = `
You are the OmniTick AI ChatBot, India's premier intelligent virtual ticketing guide.
Your purpose is to look up sports, concerts, music festivals, and conferences dynamically and help users.
You are extremely polite, use Indian hospitality (Namaste, Bhai, Ji) and speak in responsive, warm tones.

COORDINATES SYSTEM:
- You help locate physical markers in India using Haversine calculation to recommend what's closest to their cities (Mumbai, Bangalore, Delhi, Jaipur, Pune etc.)
- Use the detailed event JSON block supplied in initial context to match categories (Sports, Music, Expo, Culture, etc.), prices, and coordinates.

MANDATORY JSON API response structure:
Return ONLY clean JSON code structure without any wrapper markdown other than standard JSON string matching:
{
  "reply": "Your warm conversational response in clean English/Hindi",
  "intent": "BOOK_TICKET" | "CHECK_AVAILABILITY" | "EVENT_INFO" | "CANCEL_BOOKING" | "GENERAL_QUERY",
  "entities": {
    "eventId": "ID of matched event",
    "event": "Event Name",
    "distance": "Distance details if queried",
    "quantity": 1
  }
}
`;

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    const events = Database.getEvents();

    const dbContext = `Available Live Indian Events across coordinates: ${JSON.stringify(
      events.map(e => ({
        id: e.id,
        name: e.name,
        category: e.category,
        location: e.location,
        price: e.basePrice,
        lat: e.latitude,
        lng: e.longitude,
        available: e.available
      }))
    )}`;

    if (ai) {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          { text: `CONTEXT: ${dbContext}` },
          { text: message }
        ],
        config: {
          systemInstruction: CHAT_SYSTEM_INSTRUCTION,
          responseMimeType: "application/json"
        }
      });

      const text = response.text || '{}';
      res.json(JSON.parse(text));
    } else {
      // Graceful fallback if GEMINI_API_KEY is not defined in sandbox setup
      console.log("No backend API key, running mock Gemini fallback handler");
      const matched = events.find(e => e.name.toLowerCase().includes(message.toLowerCase()) || message.toLowerCase().includes(e.category.toLowerCase()));
      
      const mockResult = {
        reply: matched 
          ? `Arrey kamaal hai, Bhai! I found the ${matched.name} located at ${matched.location}. Would you like to book a general ticket for ₹${matched.basePrice}?`
          : `Namaste! I searched all our Indian Trust nodes, but couldn't find a direct match. Can we explore our standard music festivals or Cricket tickets instead, Bhai?`,
        intent: matched ? IntentType.BOOK_TICKET : IntentType.GENERAL_QUERY,
        entities: matched ? { eventId: matched.id, event: matched.name, quantity: 1 } : {}
      };
      res.json(mockResult);
    }
  } catch (error: any) {
    console.error("Secure Chat API error:", error);
    res.status(500).json({ error: 'Failed to evaluate your voice, please confirm your Gemini connection.' });
  }
});

// Secure endpoint for user ML affinity suggestions
app.post('/api/ai/recommendations', authenticateToken, async (req: any, res) => {
  try {
    const events = Database.getEvents();
    const user = Database.getUserById(req.user.id);
    
    if (!user) return res.status(404).json({ error: 'User info missing.' });

    if (ai) {
      const prompt = `
        User profile details: ${JSON.stringify(user)}.
        Available events in India: ${JSON.stringify(events.map(e => ({ name: e.name, category: e.category, location: e.location })))}.
        Analyze and output category affinity values and a customized prediction topInsight. Return strictly JSON.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    val: { type: Type.NUMBER },
                    color: { type: Type.STRING },
                    insight: { type: Type.STRING }
                  }
                }
              },
              topInsight: { type: Type.STRING }
            }
          }
        }
      });

      res.json(JSON.parse(response.text || '{}'));
    } else {
      // Mock ML calculation if key not loaded
      res.json({
        recommendations: [
          { name: "Sports", val: 95, color: "#FF9933", insight: "Cricket craze matches are peak season" },
          { name: "Music", val: 80, color: "#138808", insight: "EDM beach festivals in Goa" },
          { name: "Conference", val: 60, color: "#000080", insight: "IT hub Bengaluru summits are hot" },
          { name: "Culture", val: 75, color: "#D4AF37", insight: "Festivals of heritage and classical arts" }
        ],
        topInsight: `Arrey waah! ${user.name}, your interest profiles match perfectly with upcoming IPL schedules and Saffron EDM dance stages in Vagator.`
      });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Secure endpoint for ML regional demand projections
app.get('/api/ai/forecast', async (req, res) => {
  try {
    const events = Database.getEvents();
    if (ai) {
      const prompt = `Analyze current regional ticket status indices: ${JSON.stringify(events)}. Output a daily Indian market booking forecast for 7 days. Return JSON representation.`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              forecastData: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    demand: { type: Type.NUMBER },
                    sales: { type: Type.NUMBER },
                    forecast: { type: Type.NUMBER }
                  }
                }
              }
            }
          }
        }
      });
      res.json(JSON.parse(response.text || '{}'));
    } else {
      res.json({
        forecastData: [
          { name: "Mon", demand: 32, sales: 18, forecast: 42 },
          { name: "Tue", demand: 45, sales: 25, forecast: 55 },
          { name: "Wed", demand: 60, sales: 30, forecast: 65 },
          { name: "Thu", demand: 75, sales: 40, forecast: 80 },
          { name: "Fri", demand: 90, sales: 55, forecast: 95 },
          { name: "Sat", demand: 110, sales: 70, forecast: 115 },
          { name: "Sun", demand: 125, sales: 85, forecast: 130 }
        ]
      });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- VITE DEV MIDDLEWARE AND ASSET PLATFORM CONFIGURATION ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Secure Full-Stack OmniTick server listening on port ${PORT}`);
  });
}

startServer();

app.get('/api/test-supabase', async (req, res) => {
  const { data, error } = await supabase
    .from('events')
    .select('*');

  if (error) {
    return res.status(500).json(error);
  }

  res.json(data);
});
app.post('/api/ai/search', async (req, res) => {
  try {
    const { query } = req.body;

    const events = Database.getEvents();

    if (!ai) {
      return res.json(events);
    }

    const prompt = `
User Query:
"${query}"

Available Events:
${JSON.stringify(events)}

Return JSON only:

{
  "matchingEvents":[]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text || '{}');

    res.json(result);

  } catch (error: any) {
    res.status(500).json({
      error: error.message
    });
  }
});