
import { User, UserRole, Job, JobStatus, FinancialRecord, SupportTicket } from '../types';

// Mock Users
export const MOCK_USERS: User[] = [
  {
    id: 'admin_1',
    name: 'Admin User',
    email: 'mv.botez@gmail.com',
    password: 'pass123',
    role: UserRole.ADMIN,
    isVerified: true,
    emailVerified: true,
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin'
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
  },
  {
    id: 't_multi',
    name: 'Alex Alltrades',
    email: 'alex@example.com',
    password: 'pass123',
    role: UserRole.TRADESPERSON,
    isVerified: true,
    emailVerified: true,
    tradeType: 'Multi-Skilled Finisher',
    skills: ['Painting', 'Plastering', 'Flooring'],
    radius: 15,
    rating: 4.9,
    avatarUrl: 'https://picsum.photos/100/100?random=44',
    location: 'London',
    postcode: 'N1 6BY',
    bio: 'Specialist in high-end internal finishes. From smooth plaster to perfect paint and premium flooring.'
  },
  {
    id: 't_charlie',
    name: 'Charlie Colors',
    email: 'charlie@example.com',
    password: 'pass123',
    role: UserRole.TRADESPERSON,
    isVerified: true,
    emailVerified: true,
    tradeType: 'Decorator & Floor Specialist',
    skills: ['Painting', 'Flooring'],
    radius: 12,
    rating: 4.7,
    avatarUrl: 'https://picsum.photos/100/100?random=55',
    location: 'London',
    postcode: 'E1 6AN',
    bio: 'Bringing life to rooms with professional painting and expert flooring installations.'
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
        materialsCost: 600,
        materialsMarkup: 20, 
        description: 'Labor and Materials for Decking',
        status: 'ACCEPTED_FULL'
      }
    ],
    contract: {
      id: 'c1',
      terms: 'Scope: Build 3x4m deck using English Oak. Timeline: 1 week. Payment: Upon completion.',
      signedByHomeowner: true,
      signedByTradesperson: true,
      timestamp: Date.now()
    },
    isPublic: false,
    associatedItems: []
  },
  {
    id: 'j-open-1',
    homeownerId: 'h-anon-1',
    title: 'Living Room Repaint',
    description: 'Fresh white coat for a 20sqm living room. Walls and ceiling.',
    location: 'London',
    postcode: 'SW1A 1AA',
    urgency: 'SOON',
    category: 'Painting',
    status: JobStatus.OPEN,
    postedDate: Date.now() - 86400000,
    messages: [],
    quotes: [],
    isPublic: true,
    associatedItems: []
  },
  {
    id: 'j-open-2',
    homeownerId: 'h-anon-2',
    title: 'Victorian Tile Restoration',
    description: 'Restore entryway tiles. Some cracks and missing pieces.',
    location: 'London',
    postcode: 'N1 6BY',
    urgency: 'LATER',
    category: 'Tiling',
    status: JobStatus.OPEN,
    postedDate: Date.now() - 172800000,
    messages: [],
    quotes: [],
    isPublic: true,
    associatedItems: []
  },
  {
    id: 'j-open-3',
    homeownerId: 'h3',
    title: 'Kitchen Skirting Replacement',
    description: 'MDF skirting boards needed for a small kitchen area.',
    location: 'Bristol',
    postcode: 'BS8 1TH',
    urgency: 'URGENT',
    category: 'Carpentry',
    status: JobStatus.OPEN,
    postedDate: Date.now(),
    messages: [],
    quotes: [],
    isPublic: true,
    associatedItems: []
  }
];

export const MOCK_FINANCIALS: FinancialRecord[] = [
  { id: 'f1', tradespersonId: 'u2', type: 'EXPENSE', amount: 450, category: 'Materials', date: Date.now() - 100000000, description: 'Timber from builder\'s merchant' },
  { id: 'f2', tradespersonId: 'u2', type: 'INCOME', amount: 950, category: 'Labor', date: Date.now() - 200000000, description: 'Decking project stage payment' },
  { id: 'f3', tradespersonId: 't_multi', type: 'INCOME', amount: 1500, category: 'Labor', date: Date.now() - 300000000, description: 'Internal finishing completion' },
  { id: 'f4', tradespersonId: 't_charlie', type: 'INCOME', amount: 800, category: 'Labor', date: Date.now() - 50000000, description: 'Bedroom floor sanding & polish' },
];

export const MOCK_TICKETS: SupportTicket[] = [
  { id: 't1', userId: 't_multi', subject: 'Inquiry about multi-skill certification', description: 'Can I verify my qualifications for both flooring and painting?', status: 'OPEN', type: 'SUPPORT' }
];
