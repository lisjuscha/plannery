import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}
interface State {
  error: Error | null
}

/** Fängt Render-/Lifecycle-Fehler ab und zeigt statt eines weißen Bildschirms
 *  einen verständlichen Hinweis mit Neu-laden-Option. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App-Fehler:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-cream px-6 text-center text-ink">
        <p className="font-script text-4xl text-accent">Hoppla</p>
        <h1 className="text-xl">Etwas ist schiefgelaufen</h1>
        <p className="max-w-sm text-sm text-muted">
          Die App ist auf einen Fehler gestoßen. Deine Daten sind sicher in der Cloud. Lad die
          App einfach neu.
        </p>
        <button className="btn-primary" onClick={() => window.location.reload()}>
          Neu laden
        </button>
      </div>
    )
  }
}
