
export enum UserRole {
  HOMEOWNER = 'HOMEOWNER',
  TRADESPERSON = 'TRADESPERSON',
  ADMIN = 'ADMIN'
}

export enum JobStatus {
  OPEN = 'OPEN',
  QUOTED = 'QUOTED',
  CONTRACT_PENDING = 'CONTRACT_PENDING',
  CONTRACT_SIGNED = 'CONTRACT_SIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  INVOICED = 'INVOICED',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED'
}

export interface User {
  id: string;
  name: string;
  email?: string;
  password?: string; // Added for MVP auth simulation
  role: UserRole;
  isVerified: boolean;
  avatarUrl: string;
  postcode?: string;
  tradeType?: string; // Only for tradespeople
  skills?: string[];  // Array of skill categories (e.g. ['Painting', 'Carpentry'])
  radius?: number;    // Operating radius in km
  rating?: number;
  location?: string;
  bio?: string;
}

export interface Message {
  id: string;
  senderId: string;
  recipientId: string;
  text: string;
  timestamp: number;
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  timestamp: number;
}

export interface MaterialItem {
  id: string;
  name: string;
  cost: number;
}

export interface Quote {
  id: string;
  tradespersonId: string;
  labor: number;
  items?: MaterialItem[]; // For itemized quotes
  materialsCost: number; // Total cost to tradesperson
  materialsMarkup: number; // Percentage (e.g., 20 for 20%)
  description: string;
  status: 'PENDING' | 'ACCEPTED_FULL' | 'ACCEPTED_LABOR' | 'REJECTED';
}

export interface Contract {
  id: string;
  terms: string;
  signedByHomeowner: boolean;
  signedByTradesperson: boolean;
  timestamp: number;
}

export interface Invoice {
  id: string;
  amount: number;
  details: string;
  status: 'PENDING' | 'PAID';
  issuedDate: number;
}

export interface ShopItem {
  id: string;
  name: string;
  brand: string;
  price: string;
  description?: string;
  color: string;
  tag: string;
  imageUrl?: string;
  sourceUrl?: string;
  isImported?: boolean;
}

export interface Job {
  id: string;
  homeownerId: string;
  title: string;
  description: string;
  location: string; // City/State
  postcode: string;
  phoneNumber?: string; // Added for contact
  urgency: 'URGENT' | 'SOON' | 'LATER'; 
  budget?: number; // Optional, if undefined means "Quote Me"
  category: string; // Primary category
  requiredTrades?: string[]; // List of all trades needed (e.g. ['Plumber', 'Tiler'])
  status: JobStatus;
  postedDate: number;
  assignedTradespersonId?: string;
  scheduledDate?: number;
  messages: Message[];
  quotes: Quote[];
  contract?: Contract;
  invoice?: Invoice;
  renovationEstimate?: string; // AI generated text
  isPublic?: boolean;
  communityComments?: Comment[];
  associatedItems?: ShopItem[];
}

export interface FinancialRecord {
  id: string;
  tradespersonId: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  category: string; // e.g., "Material", "Labor", "Tools"
  date: number;
  description: string;
  receiptUrl?: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  subject: string;
  description: string;
  status: 'OPEN' | 'RESOLVED';
  type: 'DISPUTE' | 'SUPPORT';
}
