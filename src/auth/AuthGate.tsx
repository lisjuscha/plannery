import { useState, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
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
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-cream text-ink">
      <p className="font-script text-4xl text-accent">Plannery</p>
      <p className="text-sm text-muted">{children}</p>
    </div>
  )
}

function LoginScreen() {
  const { sendLink, signInPassword, signUp, resetPassword } = useAuth()
  const [mode, setMode] = useState<'login' | 'register' | 'link'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [sent, setSent] = useState(false)
  const [info, setInfo] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function friendly(err: unknown): string {
    const code = (err as { code?: string })?.code ?? ''
    if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
      return 'E-Mail oder Passwort falsch.'
    if (code.includes('email-already-in-use')) return 'Für diese E-Mail gibt es schon ein Konto. Melde dich an.'
    if (code.includes('weak-password')) return 'Passwort zu schwach (min. 6 Zeichen).'
    if (code.includes('invalid-email')) return 'E-Mail-Adresse ungültig.'
    if (code.includes('too-many-requests')) return 'Zu viele Versuche. Bitte später erneut.'
    return err instanceof Error ? err.message : 'Fehler'
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setInfo(null)
    try {
      const mail = email.trim()
      if (mode === 'link') {
        await sendLink(mail)
        setSent(true)
      } else if (mode === 'register') {
        await signUp(mail, password)
      } else {
        await signInPassword(mail, password)
      }
    } catch (err) {
      setError(friendly(err))
    } finally {
      setBusy(false)
    }
  }

  async function onReset() {
    if (!email.trim()) return setError('Bitte zuerst deine E-Mail eingeben.')
    setBusy(true)
    setError(null)
    try {
      await resetPassword(email.trim())
      setInfo('Wir haben dir eine E-Mail zum Zurücksetzen des Passworts geschickt.')
    } catch (err) {
      setError(friendly(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-cream px-6">
      <div className="card w-full max-w-sm p-8 text-center">
        <p className="font-script text-5xl text-accent">Plannery</p>
        <h1 className="mt-1 text-2xl">Atelier</h1>
        <p className="mt-2 text-sm text-muted">Dein ästhetischer All-in-one-Planner.</p>

        {sent ? (
          <div className="mt-6 space-y-2">
            <p className="text-sm">
              Check deine Mails — Login-Link an<br />
              <span className="font-medium">{email}</span>.
            </p>
            <p className="text-xs text-muted">Öffne den Link auf diesem Gerät.</p>
            <button className="btn-ghost mt-2" onClick={() => { setSent(false); setMode('login') }}>
              Zurück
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
                inputMode="email"
                autoCapitalize="off"
                autoCorrect="off"
                className="input mt-1"
                placeholder="du@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            {mode !== 'link' && (
              <label className="block text-sm">
                <span className="text-muted">Passwort</span>
                <div className="relative mt-1">
                  <input
                    type={show ? 'text' : 'password'}
                    required
                    minLength={mode === 'register' ? 8 : undefined}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    className="input pr-11"
                    placeholder={mode === 'register' ? 'min. 8 Zeichen' : 'Passwort'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-muted"
                    aria-label={show ? 'Passwort verbergen' : 'Passwort anzeigen'}
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>
            )}

            {error && <p className="text-sm text-red-500">{error}</p>}
            {info && <p className="text-sm text-accent">{info}</p>}

            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy
                ? 'Moment…'
                : mode === 'link'
                  ? 'Login-Link senden'
                  : mode === 'register'
                    ? 'Konto erstellen'
                    : 'Anmelden'}
            </button>

            <div className="flex flex-col gap-1 pt-1 text-center text-xs text-accent">
              {mode === 'login' && (
                <>
                  <button type="button" className="hover:underline" onClick={onReset}>
                    Passwort vergessen?
                  </button>
                  <button type="button" className="hover:underline" onClick={() => { setMode('register'); setError(null) }}>
                    Neues Konto erstellen
                  </button>
                </>
              )}
              {mode === 'register' && (
                <button type="button" className="hover:underline" onClick={() => { setMode('login'); setError(null) }}>
                  Ich habe schon ein Konto
                </button>
              )}
              <button
                type="button"
                className="text-muted hover:underline"
                onClick={() => { setMode(mode === 'link' ? 'login' : 'link'); setError(null) }}
              >
                {mode === 'link' ? 'Mit Passwort anmelden' : 'Stattdessen Login-Link per E-Mail'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

function SetupScreen() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-cream px-6">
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
