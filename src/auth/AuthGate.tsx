import { useState, type ReactNode } from 'react'
import { useAuth } from './AuthProvider'

export function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading, configured } = useAuth()

  if (!configured) return <SetupScreen />
  if (loading) return <Splash>Einen Moment…</Splash>
  if (!user) return <LoginScreen />
  return <>{children}</>
}

function Splash({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-cream text-ink">
      <p className="font-script text-4xl text-accent">Plannery</p>
      <p className="text-sm text-muted">{children}</p>
    </div>
  )
}

function LoginScreen() {
  const { sendLink } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await sendLink(email.trim())
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Senden')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-6">
      <div className="card w-full max-w-sm p-8 text-center">
        <p className="font-script text-5xl text-accent">Plannery</p>
        <h1 className="mt-1 text-2xl">Atelier</h1>
        <p className="mt-2 text-sm text-muted">Dein ästhetischer All-in-one-Planner.</p>

        {sent ? (
          <div className="mt-6 space-y-2">
            <p className="text-sm">
              Check deine Mails — wir haben einen Login-Link an<br />
              <span className="font-medium">{email}</span> geschickt.
            </p>
            <p className="text-xs text-muted">
              Öffne den Link auf diesem Gerät. Kein Passwort nötig.
            </p>
            <button className="btn-ghost mt-2" onClick={() => setSent(false)}>
              Andere E-Mail nutzen
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-3 text-left">
            <label className="block text-sm">
              <span className="text-muted">E-Mail</span>
              <input
                type="email"
                required
                autoComplete="email"
                className="input mt-1"
                placeholder="du@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? 'Senden…' : 'Login-Link senden'}
            </button>
            <p className="text-center text-xs text-muted">
              Passwortlos. Jede E-Mail = eigener, privater Planer.
            </p>
          </form>
        )}
      </div>
    </div>
  )
}

function SetupScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-6">
      <div className="card w-full max-w-md p-8">
        <p className="font-script text-4xl text-accent">Plannery</p>
        <h1 className="mt-1 text-xl">Fast fertig — Firebase verbinden</h1>
        <p className="mt-3 text-sm text-muted">
          Die App läuft, aber es fehlt noch die kostenlose Firebase-Konfiguration für
          Login &amp; Cloud-Backup. So geht’s:
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">
          <li>Auf <span className="font-medium">console.firebase.google.com</span> ein gratis Projekt anlegen.</li>
          <li>Authentication → Sign-in method → <span className="font-medium">E-Mail-Link</span> aktivieren.</li>
          <li>Firestore Database anlegen (Production-Modus).</li>
          <li>Projekteinstellungen → Web-App registrieren → Config kopieren.</li>
          <li>Werte in die Datei <span className="font-medium">.env</span> eintragen und App neu starten.</li>
        </ol>
        <p className="mt-4 text-xs text-muted">
          Vorlage liegt in <span className="font-medium">.env.example</span>. Ich führe dich bei Bedarf Schritt für Schritt durch.
        </p>
      </div>
    </div>
  )
}
