import type { ReactNode } from 'react'
import { BUSINESS_CONSTRAINTS } from '../data/requests'

interface HeaderProps {
  autoResolvedCount: number
  escalatedCount: number
  demoMode?: boolean
}

export function Header({ autoResolvedCount, escalatedCount, demoMode }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e8e8ec] bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5e6ad2]">
            <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[15px] font-semibold tracking-[-0.01em] text-[#111118]">Support Triage</h1>
              {demoMode && (
                <span className="rounded bg-[#5e6ad2]/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#5e6ad2]">
                  Demo
                </span>
              )}
            </div>
            <p className="text-[12px] leading-none text-[#8b8b96]">AI-assisted queue prioritisation</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <CapacityPill
            icon={
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
            label={`${BUSINESS_CONSTRAINTS.staffAvailable} staff`}
          />
          <CapacityPill
            icon={
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            }
            label={`${BUSINESS_CONSTRAINTS.slotsRemaining} slots`}
            accent
          />
        </div>
      </div>

      {(autoResolvedCount > 0 || escalatedCount > 0) && (
        <div className="mx-auto flex max-w-7xl gap-2 px-6 pb-3">
          {autoResolvedCount > 0 && (
            <StatBadge variant="success">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {autoResolvedCount} auto-resolved
            </StatBadge>
          )}
          {escalatedCount > 0 && (
            <StatBadge variant="warning">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              {escalatedCount} needs approval
            </StatBadge>
          )}
        </div>
      )}
    </header>
  )
}

function CapacityPill({ icon, label, accent }: { icon: ReactNode; label: string; accent?: boolean }) {
  return (
    <div
      className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium tracking-[-0.01em] ${
        accent
          ? 'bg-[#5e6ad2]/8 text-[#5e6ad2]'
          : 'bg-[#f0f0f3] text-[#5c5c66]'
      }`}
    >
      {icon}
      {label}
    </div>
  )
}

function StatBadge({ children, variant }: { children: ReactNode; variant: 'success' | 'warning' }) {
  const styles =
    variant === 'success'
      ? 'bg-emerald-50 text-emerald-700'
      : 'bg-amber-50 text-amber-700'

  return (
    <div className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium tracking-[-0.01em] ${styles}`}>
      {children}
    </div>
  )
}
