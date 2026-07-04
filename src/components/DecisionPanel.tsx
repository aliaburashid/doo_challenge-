import { useEffect, useState, type ReactNode } from 'react'
import type { TriagedRequest } from '../types'
import { getPriorityLabel, getRouteLabel } from '../lib/triage'

interface DecisionPanelProps {
  request: TriagedRequest | null
  onApprove?: () => void
  isLoading?: boolean
}

const THINKING_STEPS = [
  'Reading request...',
  'Detecting sentiment...',
  'Checking business rules...',
  'Calculating priority...',
  'Selecting owner...',
  'Generating response...',
] as const

const STEP_MS = 115 // 6 steps ≈ 690ms — under 1s total

const priorityTheme = {
  critical: { bg: 'bg-[#fff5f5]', text: 'text-[#cd2b31]', bar: 'bg-[#e5484d]' },
  high: { bg: 'bg-[#fff8f0]', text: 'text-[#cc4e00]', bar: 'bg-[#f76b15]' },
  medium: { bg: 'bg-[#fffbeb]', text: 'text-[#ad5700]', bar: 'bg-[#f5a623]' },
  low: { bg: 'bg-[#f0fdf4]', text: 'text-[#18794e]', bar: 'bg-[#30a46c]' },
}

const confidenceTheme = (value: number) => {
  if (value >= 85) return { bg: 'bg-[#f0fdf4]', text: 'text-[#18794e]', bar: 'bg-[#30a46c]' }
  if (value >= 50) return { bg: 'bg-[#edf2fe]', text: 'text-[#3a5bc7]', bar: 'bg-[#5e6ad2]' }
  return { bg: 'bg-[#fff5f5]', text: 'text-[#cd2b31]', bar: 'bg-[#e5484d]' }
}

export function DecisionPanel({ request, onApprove, isLoading }: DecisionPanelProps) {
  const [animateBars, setAnimateBars] = useState(false)
  const { phase, stepIndex } = useAiThinking(request?.id)

  useEffect(() => {
    if (request && phase === 'done') {
      setAnimateBars(false)
      const t = requestAnimationFrame(() => setAnimateBars(true))
      return () => cancelAnimationFrame(t)
    }
    setAnimateBars(false)
  }, [request?.id, phase])

  if (isLoading) {
    return <DecisionPanelSkeleton />
  }

  if (!request) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f0f0f3]">
          <svg className="h-5 w-5 text-[#8b8b96]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
          </svg>
        </div>
        <p className="mt-4 text-[13px] font-medium text-[#5c5c66]">Select a request</p>
        <p className="mt-1 text-[12px] text-[#8b8b96]">View priority, confidence, and recommended action</p>
      </div>
    )
  }

  const { decision } = request
  const priority = getPriorityLabel(decision.priorityScore)
  const pTheme = priorityTheme[priority]
  const cTheme = confidenceTheme(decision.aiConfidence)
  const isRefused = decision.route === 'refuse'
  const isAuto = decision.route === 'auto'
  const isResolved = decision.status === 'auto_resolved'

  return (
    <div key={request.id} className="flex h-full flex-col overflow-hidden animate-slide-in-right">
      {/* Header */}
      <div className="border-b border-[#e8e8ec] px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#111118]">{request.subject}</h2>
            <p className="mt-1 text-[12px] text-[#8b8b96]">
              {request.customer} · {request.email} · {request.receivedAt}
            </p>
          </div>
          {request.isVip && (
            <span className="shrink-0 rounded-md bg-[#f3e8ff] px-2 py-0.5 text-[11px] font-medium text-[#7c3aed]">
              VIP
            </span>
          )}
        </div>
        <blockquote className="mt-4 rounded-lg border border-[#e8e8ec] bg-[#fafafa] px-4 py-3 text-[13px] leading-[1.6] text-[#5c5c66]">
          "{request.message}"
        </blockquote>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <div className="mb-5 flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#edf2fe]">
            <svg className="h-3.5 w-3.5 text-[#5e6ad2]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h3 className="text-[13px] font-semibold tracking-[-0.01em] text-[#111118]">AI Decision</h3>
        </div>

        {phase === 'thinking' ? (
          <AiThinkingSequence stepIndex={stepIndex} />
        ) : (
          <div className="animate-fade-in">
            {isRefused && (
              <AlertBanner variant="error" title="AI refused to auto-resolve" subtitle="Escalated to human — policy or risk threshold exceeded" />
            )}

            {isResolved && (
              <AlertBanner
                variant="success"
                title="Automated workflow completed"
                subtitle={`KB match sent automatically — no staff capacity used${decision.kbMatch ? ` · "${decision.kbMatch}"` : ''}`}
              />
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <MetricCard
                label="Priority Score"
                value={decision.priorityScore}
                suffix="/ 100"
                theme={pTheme}
                animate={animateBars}
              />
              <MetricCard
                label="AI Confidence"
                value={decision.aiConfidence}
                suffix="%"
                theme={cTheme}
                animate={animateBars}
                sublabel={getRouteLabel(decision.route)}
              />
            </div>

            <div className="mt-4 space-y-2">
              <DetailRow label="Recommended Action" value={decision.recommendedAction} highlight />
              <DetailRow label="Owner" value={decision.owner} />
              {decision.requiresManager && (
                <div className="flex items-center gap-2 rounded-lg bg-amber-50 px-3.5 py-2.5 text-[12px] font-medium text-amber-800">
                  <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Manager approval required
                </div>
              )}
            </div>

            <Section label="Suggested Response">
              <div
                className={`rounded-lg border px-4 py-3.5 text-[13px] leading-[1.65] ${
                  isRefused
                    ? 'border-[#e8e8ec] bg-[#fafafa] text-[#5c5c66]'
                    : isAuto || isResolved
                      ? 'border-[#c4e8d1] bg-[#f0fdf4] text-[#5c5c66]'
                      : 'border-[#e8e8ec] bg-white text-[#5c5c66]'
                }`}
              >
                {decision.suggestedResponse}
              </div>
              {isRefused && (
                <p className="mt-2 text-[11px] text-[#cd2b31]">Draft only — cannot send automatically due to policy</p>
              )}
            </Section>

            <Section label="Reasoning">
              <ul className="space-y-1.5">
                {decision.reasons.map((reason, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 rounded-lg border border-[#f0f0f3] bg-[#fafafa] px-3.5 py-2.5 text-[13px] leading-[1.5] text-[#5c5c66]"
                  >
                    <span className="mt-px flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#edf2fe] text-[10px] font-semibold text-[#5e6ad2]">
                      {i + 1}
                    </span>
                    {reason}
                  </li>
                ))}
              </ul>
            </Section>
          </div>
        )}
      </div>

      {phase === 'done' && decision.route === 'draft' && decision.status !== 'auto_resolved' && onApprove && (
        <div className="border-t border-[#e8e8ec] bg-[#fafafa] px-6 py-4">
          <button
            type="button"
            onClick={onApprove}
            className="w-full rounded-lg bg-[#5e6ad2] px-4 py-2.5 text-[13px] font-medium text-white transition-all duration-150 hover:bg-[#4f5abf] active:scale-[0.98]"
          >
            Approve &amp; Send Response
          </button>
        </div>
      )}
    </div>
  )
}

function AlertBanner({ variant, title, subtitle }: { variant: 'error' | 'success'; title: string; subtitle: string }) {
  const styles =
    variant === 'error'
      ? 'border-[#f5c2c7] bg-[#fff5f5] text-[#cd2b31]'
      : 'border-[#c4e8d1] bg-[#f0fdf4] text-[#18794e]'

  const icon =
    variant === 'error' ? (
      <svg className="mt-0.5 h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ) : (
      <svg className="mt-0.5 h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )

  return (
    <div className={`mb-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-3 ${styles}`}>
      {icon}
      <div>
        <p className="text-[13px] font-medium">{title}</p>
        <p className="mt-0.5 text-[12px] opacity-80">{subtitle}</p>
      </div>
    </div>
  )
}

function MetricCard({
  label,
  value,
  suffix,
  theme,
  animate,
  sublabel,
}: {
  label: string
  value: number
  suffix: string
  theme: { bg: string; text: string; bar: string }
  animate: boolean
  sublabel?: string
}) {
  return (
    <div className={`rounded-lg border border-[#f0f0f3] p-4 ${theme.bg}`}>
      <p className={`text-[11px] font-medium uppercase tracking-[0.06em] ${theme.text} opacity-70`}>{label}</p>
      <p className={`mt-1 text-[28px] font-semibold tracking-[-0.03em] tabular-nums ${theme.text}`}>
        {value}
        <span className="text-[14px] font-medium opacity-50">{suffix}</span>
      </p>
      {sublabel && (
        <p className={`mt-1 text-[10px] font-medium uppercase tracking-[0.04em] ${theme.text} opacity-60`}>
          {sublabel}
        </p>
      )}
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-black/[0.06]">
        <div
          className={`h-full rounded-full ${theme.bar} ${animate ? 'bar-animate' : ''}`}
          style={{ width: animate ? `${value}%` : '0%' }}
        />
      </div>
    </div>
  )
}

function DetailRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div
      className={`rounded-lg border px-4 py-3 ${
        highlight ? 'border-[#d8dff8] bg-[#edf2fe]/50' : 'border-[#e8e8ec] bg-white'
      }`}
    >
      <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#8b8b96]">{label}</p>
      <p className={`mt-1 text-[13px] font-medium leading-snug ${highlight ? 'text-[#3a5bc7]' : 'text-[#111118]'}`}>
        {value}
      </p>
    </div>
  )
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-5">
      <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#8b8b96]">{label}</p>
      <div className="mt-2">{children}</div>
    </div>
  )
}

function DecisionPanelSkeleton() {
  return (
    <div className="flex h-full flex-col p-6">
      <div className="skeleton h-5 w-2/3 rounded" />
      <div className="skeleton mt-2 h-3 w-1/2 rounded" />
      <div className="skeleton mt-5 h-20 w-full rounded-lg" />
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="skeleton h-28 rounded-lg" />
        <div className="skeleton h-28 rounded-lg" />
      </div>
      <div className="skeleton mt-4 h-16 rounded-lg" />
      <div className="skeleton mt-2 h-16 rounded-lg" />
      <div className="skeleton mt-5 h-24 rounded-lg" />
    </div>
  )
}

function useAiThinking(requestId: string | undefined) {
  const [phase, setPhase] = useState<'thinking' | 'done'>('thinking')
  const [stepIndex, setStepIndex] = useState(0)

  useEffect(() => {
    if (!requestId) return

    setPhase('thinking')
    setStepIndex(0)

    const timers = THINKING_STEPS.map((_, i) =>
      i === 0 ? null : setTimeout(() => setStepIndex(i), i * STEP_MS),
    )
    const doneTimer = setTimeout(() => setPhase('done'), THINKING_STEPS.length * STEP_MS)

    return () => {
      timers.forEach((t) => t && clearTimeout(t))
      clearTimeout(doneTimer)
    }
  }, [requestId])

  return { phase, stepIndex }
}

function AiThinkingSequence({ stepIndex }: { stepIndex: number }) {
  return (
    <div className="rounded-lg border border-[#e8e8ec] bg-[#fafafa] px-4 py-4">
      <ul className="space-y-2">
        {THINKING_STEPS.map((step, i) => {
          const isDone = i < stepIndex
          const isActive = i === stepIndex
          const isPending = i > stepIndex

          return (
            <li
              key={step}
              className={`flex items-center gap-2.5 text-[13px] transition-colors duration-100 ${
                isDone
                  ? 'text-[#8b8b96]'
                  : isActive
                    ? 'font-medium text-[#5e6ad2]'
                    : 'text-[#c4c4cc]'
              }`}
            >
              <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                {isDone ? (
                  <svg className="h-3.5 w-3.5 text-[#30a46c]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : isActive ? (
                  <span className="thinking-pulse h-1.5 w-1.5 rounded-full bg-[#5e6ad2]" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e8e8ec]" />
                )}
              </span>
              <span className={isPending ? 'opacity-50' : ''}>{step}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
