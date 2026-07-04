export type RouteType = 'auto' | 'draft' | 'refuse'

export type RequestStatus = 'pending' | 'auto_resolved' | 'in_progress' | 'escalated'

export interface SupportRequest {
  id: string
  customer: string
  email: string
  subject: string
  message: string
  receivedAt: string
  isVip: boolean
  isNewCustomer: boolean
  tags: string[]
}

export interface TriageDecision {
  priorityScore: number
  aiConfidence: number
  route: RouteType
  recommendedAction: string
  owner: string
  suggestedResponse: string
  reasons: string[]
  status: RequestStatus
  kbMatch?: string
  requiresManager: boolean
}

export interface TriagedRequest extends SupportRequest {
  decision: TriageDecision
}
