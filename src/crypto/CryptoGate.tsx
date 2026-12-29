import { useState, type ReactNode } from 'react'
import { KeyRound, ShieldCheck, Download, Lock, Eye, EyeOff } from 'lucide-react'
import { useCrypto } from './CryptoProvider'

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
        aria-label={show ? 'Passphrase verbergen' : 'Passphrase anzeigen'}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  )
}

export function CryptoGate({ children }: { children: ReactNode }) {
  const { status } = useCrypto()
  if (status === 'loading') return <Splash>Entschlüssele…</Splash>
  if (status === 'setup') return <SetupScreen />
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

function SetupScreen() {
  const { setup, finishSetup } = useCrypto()
  const [pass, setPass] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recovery, setRecovery] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (pass.length < 8) return setError('Mindestens 8 Zeichen.')
    if (pass !== confirm) return setError('Passphrasen stimmen nicht überein.')
    setBusy(true)
    try {
      setRecovery(await setup(pass))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler')
    } finally {
      setBusy(false)
    }
  }

  function downloadKey() {
    const blob = new Blob(
      [`Plannery Recovery-Key\n\nBewahre diesen Schlüssel sicher auf. Ohne Passphrase ist er der\neinzige Weg zu deinen Diary- & Money-Daten.\n\n${recovery}\n`],
      { type: 'text/plain' },
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'plannery-recovery-key.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (recovery) {
    return (
      <Shell>
        <p className="flex items-center gap-2 font-script text-3xl text-accent">
          <ShieldCheck className="h-6 w-6" /> Fast fertig
        </p>
        <h1 className="mt-1 text-xl">Dein Recovery-Key</h1>
        <p className="mt-2 text-sm text-muted">
          Speichere ihn sicher (Passwort-Manager, ausgedruckt). Vergisst du deine Passphrase,
          ist das der <span className="font-medium">einzige</span> Weg zurück zu deinen Daten.
        </p>
        <p className="mt-4 select-all rounded-xl border border-line bg-surface p-3 text-center font-mono text-sm tracking-wider">
          {recovery}
        </p>
        <button className="btn-ghost mt-3 w-full" onClick={downloadKey}>
          <Download className="h-4 w-4" /> Als Datei speichern
        </button>
        <p className="mt-4 text-xs text-muted">
          Wird nicht an Google übertragen und kann nicht erneut angezeigt werden.
        </p>
        <button className="btn-primary mt-2 w-full" onClick={() => finishSetup()}>
          Ich habe ihn gespeichert
        </button>
      </Shell>
    )
  }

  return (
    <Shell>
      <p className="flex items-center gap-2 font-script text-3xl text-accent">
        <KeyRound className="h-6 w-6" /> Verschlüsselung
      </p>
      <h1 className="mt-1 text-xl">Passphrase festlegen</h1>
      <p className="mt-2 text-sm text-muted">
        Verschlüsselt deine Daten Ende-zu-Ende — nur du kannst sie lesen, Google nicht. Nötig auf
        jedem Gerät einmal.
      </p>
      <form onSubmit={submit} className="mt-5 space-y-3">
        <PasswordField value={pass} onChange={setPass} placeholder="Passphrase (min. 8 Zeichen)" autoComplete="new-password" autoFocus />
        <PasswordField value={confirm} onChange={setConfirm} placeholder="Passphrase bestätigen" autoComplete="new-password" />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? 'Richte ein…' : 'Verschlüsselung aktivieren'}
        </button>
      </form>
    </Shell>
  )
}

function UnlockScreen() {
  const { unlock, recover } = useCrypto()
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<'unlock' | 'recover'>('unlock')
  const [recKey, setRecKey] = useState('')
  const [newPass, setNewPass] = useState('')

  async function doUnlock(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await unlock(pass)
    } catch {
      setError('Falsche Passphrase.')
    } finally {
      setBusy(false)
    }
  }

  async function doRecover(e: React.FormEvent) {
    e.preventDefault()
    if (newPass.length < 8) return setError('Neue Passphrase min. 8 Zeichen.')
    setBusy(true)
    setError(null)
    try {
      await recover(recKey, newPass)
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
      {mode === 'unlock' ? (
        <>
          <h1 className="mt-1 text-xl">Passphrase eingeben</h1>
          <form onSubmit={doUnlock} className="mt-5 space-y-3">
            <PasswordField value={pass} onChange={setPass} placeholder="Passphrase" autoComplete="current-password" autoFocus />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? 'Entsperre…' : 'Entsperren'}
            </button>
          </form>
          <button className="mt-3 text-sm text-accent hover:underline" onClick={() => { setMode('recover'); setError(null) }}>
            Passphrase vergessen?
          </button>
        </>
      ) : (
        <>
          <h1 className="mt-1 text-xl">Mit Recovery-Key</h1>
          <p className="mt-2 text-sm text-muted">Recovery-Key eingeben und eine neue Passphrase setzen.</p>
          <form onSubmit={doRecover} className="mt-4 space-y-3">
            <input className="input font-mono" placeholder="XXXXX-XXXXX-…" value={recKey} onChange={(e) => setRecKey(e.target.value)} autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} autoFocus />
            <PasswordField value={newPass} onChange={setNewPass} placeholder="Neue Passphrase (min. 8)" autoComplete="new-password" />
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
    </Shell>
  )
}
