import { useState, type ReactNode } from 'react'
import { Eye, EyeOff, ShieldCheck, Download, Lock, LogOut } from 'lucide-react'
import { useAuth } from '@/auth/AuthProvider'
import { useCrypto } from '@/crypto/CryptoProvider'
import { deriveAuthSecret } from '@/crypto/crypto'
import { setPendingSecret } from '@/crypto/CryptoProvider'

export function AccountGate({ children }: { children: ReactNode }) {
  const { user, loading, configured } = useAuth()
  const { status } = useCrypto()

  if (!configured) return <FirebaseSetupScreen />
  if (loading || status === 'loading' || status === 'unlocking') return <Splash>Einen Moment…</Splash>
  // Nicht eingeloggt, oder eingeloggt aber noch keine Verschlüsselung (mitten im Registrieren):
  if (!user || status === 'setup') return <AuthScreen />
  if (status === 'locked') return <UnlockScreen />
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

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-cream px-6">
      <div className="card w-full max-w-sm p-8">{children}</div>
    </div>
  )
}

function PasswordField({
  value,
  onChange,
  placeholder,
  autoComplete,
  autoFocus,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  autoComplete: 'new-password' | 'current-password'
  autoFocus?: boolean
}) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        className="input pr-11"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        autoFocus={autoFocus}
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
  )
}

function friendly(err: unknown): string {
  const code = (err as { code?: string })?.code ?? ''
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return 'E-Mail oder Master-Passwort falsch.'
  if (code.includes('email-already-in-use')) return 'Für diese E-Mail gibt es schon ein Konto. Melde dich an.'
  if (code.includes('invalid-email')) return 'E-Mail-Adresse ungültig.'
  if (code.includes('too-many-requests')) return 'Zu viele Versuche. Bitte später erneut.'
  return err instanceof Error ? err.message : 'Fehler'
}

function RecoveryView({ recovery, onDone }: { recovery: string; onDone: () => void }) {
  function download() {
    const blob = new Blob(
      [`Plannery Recovery-Key\n\nBewahre diesen Schlüssel sicher auf. Wenn du dein Master-Passwort\nvergisst, ist er der einzige Weg zu deinen Daten.\n\n${recovery}\n`],
      { type: 'text/plain' },
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'plannery-recovery-key.txt'
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <Shell>
      <p className="flex items-center gap-2 font-script text-3xl text-accent">
        <ShieldCheck className="h-6 w-6" /> Fast fertig
      </p>
      <h1 className="mt-1 text-xl">Dein Recovery-Key</h1>
      <p className="mt-2 text-sm text-muted">
        Speichere ihn sicher (Passwort-Manager, ausgedruckt). Vergisst du dein Master-Passwort,
        ist das der <span className="font-medium">einzige</span> Weg zurück zu deinen Daten.
      </p>
      <p className="mt-4 select-all rounded-xl border border-line bg-surface p-3 text-center font-mono text-sm tracking-wider">
        {recovery}
      </p>
      <button className="btn-ghost mt-3 w-full" onClick={download}>
        <Download className="h-4 w-4" /> Als Datei speichern
      </button>
      <button className="btn-primary mt-2 w-full" onClick={onDone}>
        Ich habe ihn gespeichert
      </button>
    </Shell>
  )
}

function AuthScreen() {
  const { user, signUp, signInPassword, resetPassword } = useAuth()
  const { status, setup, finishSetup } = useCrypto()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState(user?.email ?? '')
  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [recovery, setRecovery] = useState<string | null>(null)

  // Mitten im Registrieren / Verschlüsselung einrichten (eingeloggt, aber noch keine Krypto).
  const setupMode = !!user && status === 'setup'

  if (recovery) return <RecoveryView recovery={recovery} onDone={finishSetup} />

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setInfo(null)
    const mail = email.trim()
    if ((mode === 'register' || setupMode) && pw.length < 8) return setError('Master-Passwort min. 8 Zeichen.')
    if ((mode === 'register' || setupMode) && pw !== confirm) return setError('Passwörter stimmen nicht überein.')
    setBusy(true)
    try {
      if (setupMode) {
        setRecovery(await setup(pw))
      } else if (mode === 'register') {
        const authSecret = await deriveAuthSecret(mail, pw)
        await signUp(mail, authSecret)
        setRecovery(await setup(pw))
      } else {
        const authSecret = await deriveAuthSecret(mail, pw)
        setPendingSecret(pw)
        await signInPassword(mail, authSecret)
        // CryptoProvider entsperrt danach automatisch mit dem Master-Passwort.
      }
    } catch (err) {
      setPendingSecret(null)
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
      setInfo('E-Mail zum Zurücksetzen geschickt. Danach brauchst du zusätzlich deinen Recovery-Key, um die Daten zu entschlüsseln.')
    } catch (err) {
      setError(friendly(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell>
      <div className="text-center">
        <p className="font-script text-5xl text-accent">Plannery</p>
        <h1 className="mt-1 text-2xl">Atelier</h1>
        <p className="mt-2 text-sm text-muted">
          {setupMode ? 'Lege dein Master-Passwort fest.' : 'Dein ästhetischer All-in-one-Planner.'}
        </p>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-3 text-left">
        {!setupMode && (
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
        )}

        <label className="block text-sm">
          <span className="text-muted">Master-Passwort</span>
          <div className="mt-1">
            <PasswordField
              value={pw}
              onChange={setPw}
              placeholder={mode === 'register' || setupMode ? 'min. 8 Zeichen' : 'Master-Passwort'}
              autoComplete={mode === 'register' || setupMode ? 'new-password' : 'current-password'}
              autoFocus
            />
          </div>
        </label>

        {(mode === 'register' || setupMode) && (
          <label className="block text-sm">
            <span className="text-muted">Master-Passwort bestätigen</span>
            <div className="mt-1">
              <PasswordField value={confirm} onChange={setConfirm} placeholder="wiederholen" autoComplete="new-password" />
            </div>
          </label>
        )}

        {error && <p className="text-sm text-red-500">{error}</p>}
        {info && <p className="text-sm text-accent">{info}</p>}

        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? 'Moment…' : setupMode ? 'Verschlüsselung aktivieren' : mode === 'register' ? 'Konto erstellen' : 'Anmelden'}
        </button>

        {!setupMode && (
          <div className="flex flex-col gap-1 pt-1 text-center text-xs">
            <button type="button" className="text-accent hover:underline" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null) }}>
              {mode === 'login' ? 'Neues Konto erstellen' : 'Ich habe schon ein Konto'}
            </button>
            {mode === 'login' && (
              <button type="button" className="text-muted hover:underline" onClick={onReset}>
                Master-Passwort vergessen?
              </button>
            )}
            <p className="pt-1 text-muted">
              Ein Passwort für alles. Es verschlüsselt deine Daten Ende-zu-Ende — nur du kannst sie lesen.
            </p>
          </div>
        )}
      </form>
    </Shell>
  )
}

function UnlockScreen() {
  const { user, signOut } = useAuth()
  const { unlock, recover } = useCrypto()
  const [mode, setMode] = useState<'unlock' | 'recover'>('unlock')
  const [pw, setPw] = useState('')
  const [recKey, setRecKey] = useState('')
  const [newPw, setNewPw] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function doUnlock(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await unlock(pw)
    } catch {
      setError('Master-Passwort falsch.')
    } finally {
      setBusy(false)
    }
  }

  async function doRecover(e: React.FormEvent) {
    e.preventDefault()
    if (newPw.length < 8) return setError('Neues Master-Passwort min. 8 Zeichen.')
    setBusy(true)
    setError(null)
    try {
      await recover(recKey, newPw)
    } catch {
      setError('Recovery-Key ungültig.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell>
      <p className="flex items-center gap-2 font-script text-3xl text-accent">
        <Lock className="h-6 w-6" /> Entsperren
      </p>
      <p className="mt-1 text-xs text-muted">{user?.email}</p>

      {mode === 'unlock' ? (
        <>
          <form onSubmit={doUnlock} className="mt-4 space-y-3">
            <PasswordField value={pw} onChange={setPw} placeholder="Master-Passwort" autoComplete="current-password" autoFocus />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? 'Entsperre…' : 'Entsperren'}
            </button>
          </form>
          <button className="mt-3 text-sm text-accent hover:underline" onClick={() => { setMode('recover'); setError(null) }}>
            Master-Passwort vergessen?
          </button>
        </>
      ) : (
        <>
          <h1 className="mt-2 text-lg">Mit Recovery-Key</h1>
          <form onSubmit={doRecover} className="mt-3 space-y-3">
            <input className="input font-mono" placeholder="XXXXX-XXXXX-…" value={recKey} onChange={(e) => setRecKey(e.target.value)} autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} autoFocus />
            <PasswordField value={newPw} onChange={setNewPw} placeholder="Neues Master-Passwort (min. 8)" autoComplete="new-password" />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? 'Stelle wieder her…' : 'Wiederherstellen'}
            </button>
          </form>
          <button className="mt-3 text-sm text-accent hover:underline" onClick={() => { setMode('unlock'); setError(null) }}>
            Zurück
          </button>
        </>
      )}

      <button className="mt-4 flex items-center gap-1 text-xs text-muted hover:text-ink" onClick={() => signOut()}>
        <LogOut className="h-3 w-3" /> Abmelden
      </button>
    </Shell>
  )
}

function FirebaseSetupScreen() {
  return (
    <Shell>
      <p className="font-script text-4xl text-accent">Plannery</p>
      <h1 className="mt-1 text-xl">Fast fertig — Firebase verbinden</h1>
      <p className="mt-3 text-sm text-muted">
        Die App läuft, aber es fehlt die Firebase-Konfiguration (Werte in <span className="font-medium">.env</span>).
      </p>
    </Shell>
  )
}
