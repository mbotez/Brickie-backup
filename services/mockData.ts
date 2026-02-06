
import { User, UserRole, Job, JobStatus, FinancialRecord, SupportTicket } from '../types';

// Mock Users
export const MOCK_USERS: User[] = [
  {
    id: 'admin-01',
    name: 'Brickie Admin',
    email: 'admin@brickie.com',
    password: 'admin123',
    role: UserRole.ADMIN,
    isVerified: true,
    emailVerified: true,
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=admin',
    location: 'HQ'
  },
  {
    id: 'h3',
    name: 'Sarah Stone',
    email: 'sarah@example.com',
    password: 'pass123',
    role: UserRole.HOMEOWNER,
    isVerified: true,
    emailVerified: true,
    avatarUrl: 'https://picsum.photos/100/100?random=11',
    location: 'Bristol, UK',
    postcode: 'SW1A 1AA'
  },
  {
    id: 'u2',
    name: 'Bob Builder',
    email: 'bob@example.com',
    password: 'pass123',
    role: UserRole.TRADESPERSON,
    isVerified: true,
    emailVerified: true,
    tradeType: 'Carpenter',
    skills: ['Carpentry', 'Flooring', 'Kitchen'],
    radius: 10,
    rating: 4.8,
    avatarUrl: 'https://picsum.photos/100/100?random=2',
    location: 'London',
    postcode: 'SE1 7PB',
    bio: 'Master carpenter specializing in Victorian renovations.'
  }
];

// Mock Jobs
export const MOCK_JOBS: Job[] = [
  {
    id: 'j2',
    homeownerId: 'h3',
    title: 'Timber Decking Installation',
    description: '3m x 4m hardwood decking for the garden terrace.',
    location: 'Bristol',
    postcode: 'BS1 5TY',
    urgency: 'SOON',
    category: 'Carpentry',
    requiredTrades: ['Carpenter', 'Builder'],
    status: JobStatus.IN_PROGRESS,
    postedDate: Date.now() - 604800000,
    assignedTradespersonId: 'u2',
    scheduledDate: Date.now() + 86400000,
    messages: [
      { id: 'm1', senderId: 'h3', recipientId: 'u2', text: 'When can you start?', timestamp: Date.now() - 500000000 },
      { id: 'm2', senderId: 'u2', recipientId: 'h3', text: 'Next Monday looks good.', timestamp: Date.now() - 400000000 }
    ],
    quotes: [
      {
        id: 'q1',
        tradespersonId: 'u2',
        labor: 1200,
        description: 'Labor for Decking',
        status: 'ACCEPTED_FULL'
      }
    ],
    isPublic: false
  }
];

export const MOCK_FINANCIALS: FinancialRecord[] = [
  { id: 'f1', tradespersonId: 'u2', type: 'EXPENSE', amount: 450, category: 'Materials', date: Date.now() - 100000000, description: 'Timber from builder\'s merchant' }
];

export const MOCK_TICKETS: SupportTicket[] = [
  { 
    id: 't1', 
    userId: 'h3', 
    subject: 'Question about payment', 
    description: 'Is the payment held in escrow or paid directly?', 
    status: 'OPEN', 
    type: 'SUPPORT',
    responses: [] 
  },
  {
    id: 't2',
    userId: 'u2',
    subject: 'Verification Help',
    description: 'I uploaded my ID but it still says pending. Please check.',
    status: 'OPEN',
    type: 'SUPPORT',
    responses: []
  }
];
