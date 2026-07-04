import type { TriagedRequest } from '../types'
import { getPriorityLabel, getRouteLabel } from '../lib/triage'

interface QueueListProps {
  requests: TriagedRequest[]
  selectedId: string | null
  onSelect: (id: string) => void
  highlightId?: string | null
  escalationId?: string | null
  isLoading?: boolean
  queueReady?: boolean
}

const priorityDot = {
  critical: 'bg-[#e5484d]',
  high: 'bg-[#f76b15]',
  medium: 'bg-[#f5a623]',
  low: 'bg-[#30a46c]',
}

const routeBadge = {
  auto: 'bg-[#e6f6ed] text-[#18794e]',
  draft: 'bg-[#edf2fe] text-[#3a5bc7]',
  refuse: 'bg-[#ffeaea] text-[#cd2b31]',
}

export function QueueList({ requests, selectedId, onSelect, highlightId, escalationId, isLoading, queueReady }: QueueListProps) {
  const active = requests.filter((r) => r.decision.status !== 'auto_resolved')
  const resolved = requests.filter((r) => r.decision.status === 'auto_resolved')

  if (isLoading) {
    return (
      <div className="flex h-full flex-col">
        <div className="border-b border-[#e8e8ec] px-5 py-4">
          <div className="skeleton h-4 w-28 rounded" />
          <div className="skeleton mt-2 h-3 w-36 rounded" />
        </div>
        <div className="space-y-1.5 p-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-lg p-3.5">
              <div className="skeleton h-4 w-3/4 rounded" />
              <div className="skeleton mt-2 h-3 w-1/2 rounded" />
              <div className="skeleton mt-3 h-5 w-20 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col bg-[#fafafa]">
      <div className="border-b border-[#e8e8ec] bg-white px-5 py-4">
        <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-[#111118]">Incoming Queue</h2>
        <p className="mt-0.5 text-[12px] text-[#8b8b96]">Sorted by priority</p>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <div className="space-y-0.5">
          {active.map((req, i) => (
            <QueueItem
              key={req.id}
              request={req}
              isSelected={selectedId === req.id}
              isHighlighted={highlightId === req.id}
              isEscalation={escalationId === req.id}
              onSelect={() => onSelect(req.id)}
              staggerClass={queueReady ? `stagger-${Math.min(i + 1, 5)}` : ''}
              hidden={!queueReady}
            />
          ))}
        </div>

        {resolved.length > 0 && (
          <div className="mt-4 animate-fade-in">
            <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#8b8b96]">
              Resolved by AI
            </p>
            <div className="space-y-0.5">
              {resolved.map((req) => (
                <QueueItem
                  key={req.id}
                  request={req}
                  isSelected={selectedId === req.id}
                  isHighlighted={highlightId === req.id}
                  onSelect={() => onSelect(req.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function QueueItem({
  request,
  isSelected,
  isHighlighted,
  isEscalation,
  onSelect,
  staggerClass,
  hidden,
}: {
  request: TriagedRequest
  isSelected: boolean
  isHighlighted?: boolean
  isEscalation?: boolean
  onSelect: () => void
  staggerClass?: string
  hidden?: boolean
}) {
  const { decision } = request
  const priority = getPriorityLabel(decision.priorityScore)
  const isResolved = decision.status === 'auto_resolved'

  return (
    <button
      type="button"
      onClick={onSelect}
      className={[
        'group w-full rounded-lg px-3.5 py-3 text-left transition-all duration-200 ease-out',
        hidden ? 'opacity-0' : 'animate-slide-up',
        staggerClass ?? '',
        isSelected
          ? 'bg-white shadow-[0_0_0_1px_#5e6ad2,0_1px_3px_rgba(0,0,0,0.04)]'
          : 'hover:bg-white/80',
        isHighlighted ? 'animate-pulse-ring' : '',
        isEscalation ? 'animate-escalation-glow ring-1 ring-amber-300/60' : '',
        isResolved ? 'opacity-60' : '',
      ].join(' ')}
    >
      <div className="flex items-start gap-2.5">
        <div className={`mt-[7px] h-[6px] w-[6px] shrink-0 rounded-full ${priorityDot[priority]}`} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[13px] font-medium tracking-[-0.01em] text-[#111118]">
              {request.subject}
            </span>
            <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-[#8b8b96]">
              {decision.priorityScore}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[12px] text-[#8b8b96]">{request.customer}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <span className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-medium tracking-[0.02em] ${routeBadge[decision.route]}`}>
              {getRouteLabel(decision.route)}
            </span>
            {request.isVip && (
              <span className="inline-flex rounded bg-[#f3e8ff] px-1.5 py-0.5 text-[10px] font-medium text-[#7c3aed]">
                VIP
              </span>
            )}
            {isResolved && (
              <span className="inline-flex rounded bg-[#e6f6ed] px-1.5 py-0.5 text-[10px] font-medium text-[#18794e]">
                Sent
              </span>
            )}
            {decision.requiresManager && (
              <span className="inline-flex rounded bg-[#fff8e6] px-1.5 py-0.5 text-[10px] font-medium text-[#ad5700]">
                Manager
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  )
}
