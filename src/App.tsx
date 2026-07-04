import { useCallback, useEffect, useMemo, useState } from 'react'
import { Header } from './components/Header'
import { QueueList } from './components/QueueList'
import { DecisionPanel } from './components/DecisionPanel'
import { ToastStack, type ToastItem } from './components/ToastStack'
import { incomingRequests } from './data/requests'
import { DEMO } from './lib/demo'
import { triageAll } from './lib/triage'
import type { TriagedRequest } from './types'

let toastCounter = 0

function createToast(
  variant: ToastItem['variant'],
  title: string,
  subtitle?: string,
): ToastItem {
  return { id: `toast-${++toastCounter}`, variant, title, subtitle }
}

function App() {
  const initialQueue = useMemo(() => triageAll(incomingRequests), [])
  const [queue, setQueue] = useState<TriagedRequest[]>(initialQueue)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [queueReady, setQueueReady] = useState(false)
  const [highlightId, setHighlightId] = useState<string | null>(null)
  const [escalationId, setEscalationId] = useState<string | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const pushToast = useCallback((toast: ToastItem) => {
    setToasts((prev) => [...prev, toast])
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // End loading skeleton (separate effect — survives React StrictMode double-mount)
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
      setQueueReady(true)
    }, DEMO.loadMs)
    return () => clearTimeout(timer)
  }, [])

  // Demo Mode — scripted interview sequence
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    const schedule = (fn: () => void, ms: number) => {
      timers.push(setTimeout(fn, ms))
    }

    // Phase 1: open VIP (highest priority)
    schedule(() => {
      setSelectedId(DEMO.vip)
      pushToast(createToast('info', 'VIP request prioritised', 'Score 92 — highest in queue'))
    }, DEMO.loadMs)

    // Phase 2: auto-resolve pricing at 2s
    schedule(() => {
      setQueue((prev) =>
        prev.map((req) =>
          req.id === DEMO.pricing
            ? { ...req, decision: { ...req.decision, status: 'auto_resolved' as const } }
            : req,
        ),
      )
      setHighlightId(DEMO.pricing)
      pushToast(createToast('success', 'Pricing question auto-resolved', 'KB answer sent · 0 staff used'))
      schedule(() => setHighlightId(null), 2500)
    }, DEMO.loadMs + DEMO.autoResolveMs)

    // Phase 3: highlight manager escalation
    schedule(() => {
      setSelectedId(DEMO.escalation)
      setEscalationId(DEMO.escalation)
      pushToast(
        createToast('warning', 'AI refused — escalation required', 'Refund exceeds limit · manager approval needed'),
      )
      schedule(() => setEscalationId(null), 4000)
    }, DEMO.loadMs + DEMO.escalationMs)

    return () => timers.forEach(clearTimeout)
  }, [pushToast])

  const selected = queue.find((r) => r.id === selectedId) ?? null

  const autoResolvedCount = queue.filter((r) => r.decision.status === 'auto_resolved').length
  const escalatedCount = queue.filter((r) => r.decision.requiresManager).length

  const handleApprove = useCallback(() => {
    if (!selectedId) return
    setQueue((prev) =>
      prev.map((req) =>
        req.id === selectedId
          ? { ...req, decision: { ...req.decision, status: 'in_progress' as const } }
          : req,
      ),
    )
  }, [selectedId])

  return (
    <div className="flex min-h-screen flex-col">
      <Header autoResolvedCount={autoResolvedCount} escalatedCount={escalatedCount} demoMode />

      <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-5">
        <div className="flex h-[calc(100vh-88px)] min-h-[560px] overflow-hidden rounded-xl border border-[#e8e8ec] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="w-full border-r border-[#e8e8ec] md:w-[360px] md:shrink-0">
            <QueueList
              requests={queue}
              selectedId={selectedId}
              onSelect={setSelectedId}
              highlightId={highlightId}
              escalationId={escalationId}
              isLoading={isLoading}
              queueReady={queueReady}
            />
          </div>

          <div className="hidden flex-1 md:block">
            <DecisionPanel request={selected} onApprove={handleApprove} isLoading={isLoading} />
          </div>
        </div>
      </main>

      {selected && !isLoading && (
        <div className="fixed inset-x-0 bottom-0 max-h-[70vh] overflow-hidden rounded-t-xl border border-[#e8e8ec] bg-white shadow-[0_-4px_24px_rgba(0,0,0,0.08)] md:hidden">
          <DecisionPanel request={selected} onApprove={handleApprove} />
        </div>
      )}

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}

export default App
