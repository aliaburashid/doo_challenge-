import { BUSINESS_CONSTRAINTS } from '../data/requests'
import type { SupportRequest, TriageDecision, TriagedRequest } from '../types'

function scorePriority(req: SupportRequest): number {
  let score = 40

  if (req.isVip) score += 30
  if (req.tags.includes('double-charge') || req.tags.includes('billing')) score += 25
  if (req.tags.includes('reputation-threat')) score += 20
  if (req.tags.includes('same-day') || req.tags.includes('urgent')) score += 15
  if (req.isNewCustomer) score += 10
  if (req.tags.includes('angry')) score += 10
  if (req.tags.includes('cancellation')) score += 12
  if (req.tags.includes('pricing') || req.tags.includes('faq')) score -= 25

  return Math.min(100, Math.max(0, score))
}

function triageRequest(req: SupportRequest): TriageDecision {
  const priorityScore = scorePriority(req)

  // Automated workflow: KB pricing FAQ
  if (req.tags.includes('pricing')) {
    return {
      priorityScore: 35,
      aiConfidence: 95,
      route: 'auto',
      recommendedAction: 'Auto-send knowledge base answer',
      owner: 'System (automated)',
      suggestedResponse:
        'Hi Tom, thanks for reaching out! A standard 60-minute appointment is $85. We also offer a 3-session package at $225 (save $30). You can book directly at boo.app/book or reply here if you have more questions.',
      reasons: [
        'I matched this to our "Standard Pricing & Packages" article with 98% confidence — the answer is straightforward and unlikely to need follow-up.',
        'There\'s no billing dispute or emotional escalation here, so I\'m comfortable handling this without a human.',
        'Sending this automatically frees up your team — no agent time needed for a simple FAQ.',
        'My confidence is 95%, which is above our 85% threshold for auto-reply, so I\'ve drafted a response you can send as-is.',
      ],
      status: 'pending',
      kbMatch: 'Standard Pricing & Packages',
      requiresManager: false,
    }
  }

  // AI refusal + escalation: double charge
  if (req.tags.includes('double-charge')) {
    return {
      priorityScore: 88,
      aiConfidence: 32,
      route: 'refuse',
      recommendedAction: 'Investigate billing · Escalate for manager approval',
      owner: 'Sam (Billing) + Manager',
      suggestedResponse:
        'Hi Sarah, I am so sorry about the duplicate charge — I completely understand your frustration. I have flagged this for our billing team to investigate right away. We will confirm the exact amount and resolve this within 2 hours. I cannot process refunds over $50 without manager approval, but we will make this right.',
      reasons: [
        'This looks like a billing dispute, and I don\'t yet know the refund amount — it may exceed our $50 auto-approval limit.',
        'The customer is clearly frustrated, and a wrong automated reply could push them toward a chargeback or public complaint.',
        'Our policy requires manager sign-off on refunds above the limit, so I can\'t commit to a resolution on my own.',
        'I\'m only 32% confident here — below our 50% threshold — so I\'m handing this to Sam and flagging a manager for approval.',
      ],
      status: 'escalated',
      requiresManager: true,
    }
  }

  // VIP cancellation
  if (req.isVip && req.tags.includes('cancellation')) {
    return {
      priorityScore: 92,
      aiConfidence: 48,
      route: 'draft',
      recommendedAction: 'VIP callback · Offer rebooking options',
      owner: 'Alex (VIP queue)',
      suggestedResponse:
        'Hi Elena, I sincerely apologise for the cancellation without notice — that falls short of the VIP experience you deserve. I am personally reviewing rebooking options for your executive team today. With only 3 slots remaining, I will hold the best fit for you and call within 15 minutes.',
      reasons: [
        'I\'ve prioritised this because Elena is a VIP — cancelled bookings carry high retention risk for accounts like hers.',
        'The cancellation happened same-day without notice, which threatens both revenue and the relationship.',
        `There are only ${BUSINESS_CONSTRAINTS.slotsRemaining} slots left today, so rebooking options are limited and need a careful human touch.`,
        'I\'m not confident enough to send this alone (48%) — the tone needs to feel personal, so I\'ve drafted a response for Alex to review before it goes out.',
      ],
      status: 'in_progress',
      requiresManager: false,
    }
  }

  // Reputation threat
  if (req.tags.includes('reputation-threat')) {
    return {
      priorityScore: 85,
      aiConfidence: 55,
      route: 'draft',
      recommendedAction: 'De-escalate · Priority queue · Senior agent',
      owner: 'Alex (Senior)',
      suggestedResponse:
        'Hi Priya, I am sorry you have not received a response — that is not the experience we want for you. I have moved your case to our priority queue and will personally follow up within 30 minutes. Can you share a few more details about the appointment issue so we can fix this quickly?',
      reasons: [
        'The customer is threatening a public bad review, which raises the stakes — I\'ve bumped this up the queue to protect our reputation.',
        'They\'ve given a one-hour deadline, so this needs a fast, thoughtful response rather than a template.',
        'The message reads as frustrated but salvageable — I\'d rather a senior agent de-escalate than risk an automated reply landing wrong.',
        `With only ${BUSINESS_CONSTRAINTS.staffAvailable} agents on today, I\'m routing this to Alex on the senior queue to make sure it gets the right attention.`,
      ],
      status: 'pending',
      requiresManager: false,
    }
  }

  // New customer same-day booking
  if (req.isNewCustomer && req.tags.includes('same-day')) {
    return {
      priorityScore: 78,
      aiConfidence: 72,
      route: 'draft',
      recommendedAction: 'Offer earliest slot · Hold 15 minutes',
      owner: 'Next available agent',
      suggestedResponse:
        'Hi James, welcome! We have openings today at 2:30 PM and 4:00 PM. I can hold your preferred slot for 15 minutes while you confirm. Which works best for you?',
      reasons: [
        'James is a new customer asking for a same-day slot — a good acquisition opportunity worth prioritising.',
        'Same-day requests are time-sensitive; the longer we wait, the more likely he books elsewhere.',
        `I can see ${BUSINESS_CONSTRAINTS.slotsRemaining} slots still open today and have drafted an offer with 2:30 PM and 4:00 PM options.`,
        'I\'m 72% confident in this draft, but I\'d like an agent to approve it before we hold a slot — just in case availability has shifted.',
      ],
      status: 'pending',
      requiresManager: false,
    }
  }

  return {
    priorityScore,
    aiConfidence: 50,
    route: 'draft',
    recommendedAction: 'Review and respond manually',
    owner: 'Next available agent',
    suggestedResponse: 'Thank you for contacting us. A team member will respond shortly.',
    reasons: [
      'I couldn\'t match this to a specific playbook, so I\'m playing it safe and routing it to the next available agent for a manual review.',
    ],
    status: 'pending',
    requiresManager: false,
  }
}

export function triageAll(requests: SupportRequest[]): TriagedRequest[] {
  return requests
    .map((req) => ({ ...req, decision: triageRequest(req) }))
    .sort((a, b) => b.decision.priorityScore - a.decision.priorityScore)
}

export function getPriorityLabel(score: number): 'critical' | 'high' | 'medium' | 'low' {
  if (score >= 85) return 'critical'
  if (score >= 70) return 'high'
  if (score >= 50) return 'medium'
  return 'low'
}

export function getRouteLabel(route: TriageDecision['route']): string {
  switch (route) {
    case 'auto':
      return 'Auto-resolve'
    case 'draft':
      return 'Draft for approval'
    case 'refuse':
      return 'AI refused'
  }
}
