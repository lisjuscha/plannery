import { useEffect, useState } from 'react'
import { CheckCircle2, AlertCircle } from 'lucide-react'

type Kind = 'success' | 'error'
interface Toast {
  id: number
  msg: string
  kind: Kind
}

let toasts: Toast[] = []
let listeners: Array<(t: Toast[]) => void> = []
let seq = 0

function emit() {
  listeners.forEach((l) => l(toasts))
}

/** Von überall aufrufbar - auch außerhalb von Komponenten. */
export function toast(msg: string, kind: Kind = 'success') {
  const id = ++seq
  toasts = [...toasts, { id, msg, kind }]
  emit()
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id)
    emit()
  }, 3800)
}

export function Toaster() {
  const [list, setList] = useState<Toast[]>(toasts)
  useEffect(() => {
    listeners.push(setList)
    return () => {
      listeners = listeners.filter((l) => l !== setList)
    }
  }, [])

  if (list.length === 0) return null
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6"
      aria-live="polite"
    >
      {list.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex max-w-sm items-center gap-2 rounded-full px-4 py-2 text-sm shadow-soft ${
            t.kind === 'error' ? 'bg-red-600 text-white' : 'bg-ink text-cream'
          }`}
        >
          {t.kind === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  )
}
