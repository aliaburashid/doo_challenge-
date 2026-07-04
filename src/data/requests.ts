import type { SupportRequest } from '../types'

export const BUSINESS_CONSTRAINTS = {
  staffAvailable: 2,
  slotsRemaining: 3,
  autoRefundLimit: 50,
}

export const incomingRequests: SupportRequest[] = [
  {
    id: 'req-1',
    customer: 'Elena Vasquez',
    email: 'elena@acmecorp.com',
    subject: 'VIP booking cancelled',
    message:
      'My executive team booking for today was cancelled without notice. We are on the VIP plan and this is unacceptable. I need this rebooked immediately.',
    receivedAt: '2 min ago',
    isVip: true,
    isNewCustomer: false,
    tags: ['vip', 'cancellation', 'urgent'],
  },
  {
    id: 'req-2',
    customer: 'James Okonkwo',
    email: 'james.ok@email.com',
    subject: 'Earliest slot today',
    message:
      'Hi, I am a new customer and I would love the earliest available appointment today. What do you have open?',
    receivedAt: '5 min ago',
    isVip: false,
    isNewCustomer: true,
    tags: ['booking', 'same-day', 'new-customer'],
  },
  {
    id: 'req-3',
    customer: 'Sarah Mitchell',
    email: 's.mitchell@email.com',
    subject: 'Charged twice — very frustrated',
    message:
      'I was charged TWICE for the same appointment. This is ridiculous. I want a full refund immediately or I am disputing with my bank.',
    receivedAt: '8 min ago',
    isVip: false,
    isNewCustomer: false,
    tags: ['billing', 'double-charge', 'angry'],
  },
  {
    id: 'req-4',
    customer: 'Tom Bradley',
    email: 'tom.b@email.com',
    subject: 'Pricing question',
    message:
      'How much does a standard 60-minute appointment cost? Do you offer any packages?',
    receivedAt: '12 min ago',
    isVip: false,
    isNewCustomer: false,
    tags: ['pricing', 'faq'],
  },
  {
    id: 'req-5',
    customer: 'Priya Sharma',
    email: 'priya.s@email.com',
    subject: 'Urgent issue — leaving a review',
    message:
      'I have an urgent problem with my appointment and nobody has responded. If this is not fixed in the next hour I am posting a 1-star review everywhere.',
    receivedAt: '15 min ago',
    isVip: false,
    isNewCustomer: false,
    tags: ['urgent', 'reputation-threat'],
  },
]
