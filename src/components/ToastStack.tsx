import { useEffect, type CSSProperties } from 'react'

export type ToastItem = {
  id: string
  variant: 'info' | 'success' | 'warning'
  title: string
  subtitle?: string
}

const variantStyles = {
  info: { bg: 'bg-[#edf2fe]', icon: 'text-[#5e6ad2]', border: 'border-[#d8dff8]' },
  success: { bg: 'bg-[#e6f6ed]', icon: 'text-[#18794e]', border: 'border-[#c4e8d1]' },
  warning: { bg: 'bg-[#fff8e6]', icon: 'text-[#ad5700]', border: 'border-[#f5ddb8]' },
}

interface ToastStackProps {
  toasts: ToastItem[]
  onDismiss: (id: string) => void
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
      {toasts.map((toast, i) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} style={{ animationDelay: `${i * 60}ms` }} />
      ))}
    </div>
  )
}

function Toast({
  toast,
  onDismiss,
  style,
}: {
  toast: ToastItem
  onDismiss: (id: string) => void
  style?: CSSProperties
}) {
  const s = variantStyles[toast.variant]

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 3500)
    return () => clearTimeout(timer)
  }, [toast.id, onDismiss])

  return (
    <div
      className="animate-slide-up flex items-center gap-3 rounded-lg border bg-white px-4 py-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
      style={style}
    >
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${s.bg}`}>
        <ToastIcon variant={toast.variant} className={`h-3.5 w-3.5 ${s.icon}`} />
      </span>
      <div className="min-w-[220px]">
        <p className="text-[13px] font-medium text-[#111118]">{toast.title}</p>
        {toast.subtitle && <p className="text-[11px] text-[#8b8b96]">{toast.subtitle}</p>}
      </div>
    </div>
  )
}

function ToastIcon({ variant, className }: { variant: ToastItem['variant']; className: string }) {
  if (variant === 'success') {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    )
  }
  if (variant === 'warning') {
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    )
  }
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}
