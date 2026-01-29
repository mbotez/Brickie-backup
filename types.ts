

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

export interface Review {
  quality: number;
  communication: number;
  timeliness: number;
  comment?: string;
  timestamp: number;
}

export interface User {
  id: string;
  name: string;
  email?: string;
  password?: string;
  role: UserRole;
  isVerified: boolean;
  emailVerified: boolean;
  avatarUrl: string;
  postcode?: string;
  tradeType?: string;
  skills?: string[];
  radius?: number;
  rating?: number;
  location?: string;
  bio?: string;
  companiesHouseLink?: string;
  proofOfAddressUrl?: string;
  proofOfIdentityUrl?: string;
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
  items?: MaterialItem[];
  materialsCost: number;
  materialsMarkup: number;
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

export interface Job {
  id: string;
  homeownerId: string;
  title: string;
  description: string;
  location: string;
  postcode: string;
  phoneNumber?: string;
  urgency: 'URGENT' | 'SOON' | 'LATER'; 
  budget?: number;
  category: string;
  requiredTrades?: string[];
  status: JobStatus;
  postedDate: number;
  assignedTradespersonId?: string;
  scheduledDate?: number;
  messages: Message[];
  quotes: Quote[];
  contract?: Contract;
  invoice?: Invoice;
  renovationEstimate?: string;
  isPublic?: boolean;
  communityComments?: Comment[];
  review?: Review;
  photoUrls?: string[];
  pendingVariation?: {
    description: string;
    labor: number;
  };
}

export interface FinancialRecord {
  id: string;
  tradespersonId: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  category: string;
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

// Added ShopItem interface to fix missing export error in Shop.tsx
export interface ShopItem {
  id: string;
  name: string;
  brand: string;
  price: string;
  color?: string;
  imageUrl?: string;
  sourceUrl?: string;
  tag: string;
  isImported?: boolean;
}
