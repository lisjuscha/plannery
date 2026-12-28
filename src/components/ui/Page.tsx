import type { ReactNode } from 'react'

export function Page({
  title,
  subtitle,
  action,
  children,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  children?: ReactNode
}) {
  return (
    <section>
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl leading-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Placeholder({ note }: { note?: string }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <p className="font-script text-3xl text-accent">in Arbeit</p>
      <p className="max-w-xs text-sm text-muted">
        {note ?? 'Dieses Modul wird als Nächstes gebaut.'}
      </p>
    </div>
  )
}
