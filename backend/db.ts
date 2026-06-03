import { supabase } from './supabase';
import fs from 'fs';
import path from 'path';
import { User, Event, Ticket, Transaction } from '../types';

const DB_FILE_PATH = path.join(process.cwd(), 'data', 'db.json');

// Ensure the data directory exists
const ensureDataDirectory = () => {
  const dir = path.dirname(DB_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

export interface DatabaseSchema {
  users: User[];
  events: Event[];
  tickets: Ticket[];
  transactions: Transaction[];
}

const INITIAL_SCHEMA: DatabaseSchema = {
  users: [
    {
      id: "usr-admin",
      name: "Sairam Admin",
      email: "SAIRAM1592005@gmail.com",
      role: "Admin",
      avatar: "https://i.pravatar.cc/100?img=12",
      createdAt: new Date().toISOString()
    },
    {
      id: "usr-organizer",
      name: "Saffron Events Ltd",
      email: "organizer@omnitick.in",
      role: "Organizer",
      avatar: "https://i.pravatar.cc/100?img=33",
      createdAt: new Date().toISOString()
    },
    {
      id: "usr-normal",
      name: "Aarav Sharma",
      email: "aarav@gmail.com",
      role: "User",
      avatar: "https://i.pravatar.cc/100?img=15",
      createdAt: new Date().toISOString()
    }
  ],
  events: [
    { 
      id: '1', 
      name: 'IPL 2026: MI vs CSK', 
      category: 'Sports', 
      location: 'Wankhede Stadium, Mumbai', 
      date: '2026-04-15', 
      time: '19:30',
      basePrice: 1500, 
      available: 45, 
      total: 33000, 
      image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&q=80&w=800',
      latitude: 18.9389,
      longitude: 72.8258,
      organizerId: 'usr-organizer',
      organizerName: 'Saffron Events Ltd',
      status: 'Approved' 
    },
    { 
      id: '2', 
      name: 'Sunburn Festival Goa', 
      category: 'Music', 
      location: 'Vagator Beach, Goa', 
      date: '2026-12-28', 
      time: '16:00',
      basePrice: 4500, 
      available: 120, 
      total: 50000, 
      image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800',
      latitude: 15.6030,
      longitude: 73.7336,
      organizerId: 'usr-organizer',
      organizerName: 'Saffron Events Ltd',
      status: 'Approved'
    },
    { 
      id: '3', 
      name: 'India Art Fair 2026', 
      category: 'Expo', 
      location: 'NSIC Grounds, New Delhi', 
      date: '2026-02-01', 
      time: '10:00',
      basePrice: 700, 
      available: 300, 
      total: 5000, 
      image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=800',
      latitude: 28.5528,
      longitude: 77.2691,
      organizerId: 'usr-organizer',
      organizerName: 'Saffron Events Ltd',
      status: 'Approved'
    },
    { 
      id: '4', 
      name: 'Bangalore Tech Summit', 
      category: 'Conference', 
      location: 'Bangalore Palace, Bengaluru', 
      date: '2026-11-18', 
      time: '09:00',
      basePrice: 2500, 
      available: 200, 
      total: 2000, 
      image: 'https://images.unsplash.com/photo-1540575861501-7ce0e1d1aa99?auto=format&fit=crop&q=80&w=800',
      latitude: 12.9980,
      longitude: 77.5920,
      organizerId: 'usr-organizer',
      organizerName: 'Saffron Events Ltd',
      status: 'Approved'
    },
    { 
      id: '5', 
      name: 'Holi Music Festival', 
      category: 'Music', 
      location: 'Pushkar Lake, Rajasthan', 
      date: '2026-03-14', 
      time: '11:00',
      basePrice: 1200, 
      available: 80, 
      total: 1000, 
      image: 'https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&q=80&w=800',
      latitude: 26.4897,
      longitude: 74.5511,
      organizerId: 'usr-organizer',
      organizerName: 'Saffron Events Ltd',
      status: 'Approved'
    },
    { 
      id: '6', 
      name: 'Classical Dance Festival', 
      category: 'Culture', 
      location: 'Khajuraho Temples, MP', 
      date: '2026-01-20', 
      time: '18:00',
      basePrice: 500, 
      available: 150, 
      total: 500, 
      image: 'https://images.unsplash.com/photo-1582373449142-65d880b703b1?auto=format&fit=crop&q=80&w=800',
      latitude: 24.8519,
      longitude: 79.9221,
      organizerId: 'usr-organizer',
      organizerName: 'Saffron Events Ltd',
      status: 'Approved'
    }
  ],
  tickets: [],
  transactions: []
};

// Plain JS Password hashing fallback values for simple demo passwords
// (We will use bcryptjs for genuine registration hashing)
export const demoPasswords: Record<string, string> = {
  "SAIRAM1592005@gmail.com": "$2a$10$7Xy739pL9g00Sve6V6A8Auz7V1TbyS.u66M/99OQMyvE9v4Wp5Ype", // admin123
  "organizer@omnitick.in": "$2a$10$7Xy739pL9g00Sve6V6A8Auz7V1TbyS.u66M/99OQMyvE9v4Wp5Ype", // admin123
  "aarav@gmail.com": "$2a$10$7Xy739pL9g00Sve6V6A8Auz7V1TbyS.u66M/99OQMyvE9v4Wp5Ype" // admin123
};

export class Database {
  private static load(): DatabaseSchema {
    ensureDataDirectory();
    if (!fs.existsSync(DB_FILE_PATH)) {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(INITIAL_SCHEMA, null, 2), 'utf-8');
      return INITIAL_SCHEMA;
    }
    try {
      const content = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      return JSON.parse(content) as DatabaseSchema;
    } catch (e) {
      console.error("Failed to read database file, resetting to initial schema", e);
      return INITIAL_SCHEMA;
    }
  }

  private static save(data: DatabaseSchema) {
    ensureDataDirectory();
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  }

  // Users API
  public static getUsers(): User[] {
    return this.load().users;
  }

  public static getUserById(id: string): User | undefined {
    return this.getUsers().find(u => u.id === id);
  }

  public static getUserByEmail(email: string): User | undefined {
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public static createUser(user: User): User {
    const data = this.load();
    data.users.push(user);
    this.save(data);
    return user;
  }

  public static updateUserRole(userId: string, role: string): User | undefined {
    const data = this.load();
    const userIndex = data.users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      data.users[userIndex].role = role as any;
      this.save(data);
      return data.users[userIndex];
    }
    return undefined;
  }

  // Events API
  public static getEvents(): Event[] {
    return this.load().events;
  }

  public static getEventById(id: string): Event | undefined {
    return this.getEvents().find(e => e.id === id);
  }

  public static createEvent(event: Event): Event {
    const data = this.load();
    data.events.push(event);
    this.save(data);
    return event;
  }

  public static updateEvent(id: string, updatedEvent: Partial<Event>): Event | undefined {
    const data = this.load();
    const index = data.events.findIndex(e => e.id === id);
    if (index !== -1) {
      data.events[index] = { ...data.events[index], ...updatedEvent };
      this.save(data);
      return data.events[index];
    }
    return undefined;
  }

  public static deleteEvent(id: string): boolean {
    const data = this.load();
    const initialLen = data.events.length;
    data.events = data.events.filter(e => e.id !== id);
    this.save(data);
    return data.events.length < initialLen;
  }

  // Tickets API
  public static getTickets(): Ticket[] {
    return this.load().tickets;
  }

  public static getTicketsByUserId(userId: string): Ticket[] {
    return this.getTickets().filter(t => t.userId === userId);
  }

  public static getTicketById(id: string): Ticket | undefined {
    return this.getTickets().find(t => t.id === id);
  }

  public static getTicketByHash(hash: string): Ticket | undefined {
    return this.getTickets().find(t => t.blockchainHash === hash);
  }

  public static createTicket(ticket: Ticket): Ticket {
    const data = this.load();
    data.tickets.push(ticket);
    this.save(data);
    return ticket;
  }

  public static updateTicketStatus(id: string, status: 'active' | 'cancelled' | 'used'): Ticket | undefined {
    const data = this.load();
    const index = data.tickets.findIndex(t => t.id === id);
    if (index !== -1) {
      data.tickets[index].status = status;
      this.save(data);
      return data.tickets[index];
    }
    return undefined;
  }

  // Transactions API
  public static getTransactions(): Transaction[] {
    return this.load().transactions;
  }

  public static createTransaction(tx: Transaction): Transaction {
    const data = this.load();
    data.transactions.push(tx);
    this.save(data);
    return tx;
  }
  public static async getEventsFromSupabase() {
    const { data, error } = await supabase
        .from('events')
    .select('*');
    if (error) throw error;
    return data;
    }
}