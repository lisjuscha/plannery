import { useEffect, useState, type ReactNode } from 'react'
import { Eye, EyeOff, ShieldCheck, Download, Lock, LogOut } from 'lucide-react'
import { useAuth } from '@/auth/AuthProvider'
import { useCrypto } from '@/crypto/CryptoProvider'
import { deriveAuthSecret } from '@/crypto/crypto'
import { setPendingSecret } from '@/crypto/CryptoProvider'
import { useT } from '@/i18n'

/** Master password captured at registration, consumed once to set up encryption after
 *  Firebase creates the user. Module-level so it survives the gate remount between
 *  account creation (status 'loading') and the setup step (status 'setup'). */
let justRegisteredSecret: string | null = null

export function AccountGate({ children }: { children: ReactNode }) {
  const { user, loading, configured } = useAuth()
  const { status } = useCrypto()
  const t = useT()

  if (!configured) return <FirebaseSetupScreen />
  if (loading) return <Splash>{t('Einen Moment…', 'One moment…')}</Splash>
  // Not signed in → straight to the auth screen (crypto status is irrelevant without a user).
  if (!user) return <AuthScreen />
  if (status === 'loading' || status === 'unlocking') return <Splash>{t('Einen Moment…', 'One moment…')}</Splash>
  // Signed in but no encryption yet (mid-registration):
  if (status === 'setup') return <AuthScreen />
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
  const t = useT()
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
        aria-label={show ? t('Passwort verbergen', 'Hide password') : t('Passwort anzeigen', 'Show password')}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  )
}

function friendly(err: unknown, t: (de: string, en: string) => string): string {
  const code = (err as { code?: string })?.code ?? ''
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return t('E-Mail oder Master-Passwort falsch.', 'Email or master password is wrong.')
  if (code.includes('email-already-in-use')) return t('Für diese E-Mail gibt es schon ein Konto. Melde dich an.', 'An account already exists for this email. Sign in instead.')
  if (code.includes('invalid-email')) return t('E-Mail-Adresse ungültig.', 'Invalid email address.')
  if (code.includes('too-many-requests')) return t('Zu viele Versuche. Bitte später erneut.', 'Too many attempts. Please try again later.')
  return err instanceof Error ? err.message : t('Fehler', 'Error')
}

function RecoveryView({ recovery, onDone }: { recovery: string; onDone: () => void }) {
  const t = useT()
  function download() {
    const blob = new Blob(
      [
        t(
          `Plannery Recovery-Key\n\nBewahre diesen Schlüssel sicher auf. Wenn du dein Master-Passwort\nvergisst, ist er der einzige Weg zu deinen Daten.\n\n${recovery}\n`,
          `Plannery recovery key\n\nKeep this key safe. If you forget your master password,\nit is the only way back to your data.\n\n${recovery}\n`,
        ),
      ],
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
        <ShieldCheck className="h-6 w-6" /> {t('Fast fertig', 'Almost done')}
      </p>
      <h1 className="mt-1 text-xl">{t('Dein Recovery-Key', 'Your recovery key')}</h1>
      <p className="mt-2 text-sm text-muted">
        {t(
          'Speichere ihn sicher (Passwort-Manager, ausgedruckt). Vergisst du dein Master-Passwort, ist das der ',
          'Store it safely (password manager, printed). If you forget your master password, this is the ',
        )}
        <span className="font-medium">{t('einzige', 'only')}</span>
        {t(' Weg zurück zu deinen Daten.', ' way back to your data.')}
      </p>
      <p className="mt-4 select-all rounded-xl border border-line bg-surface p-3 text-center font-mono text-sm tracking-wider">
        {recovery}
      </p>
      <button className="btn-ghost mt-3 w-full" onClick={download}>
        <Download className="h-4 w-4" /> {t('Als Datei speichern', 'Save as file')}
      </button>
      <button className="btn-primary mt-2 w-full" onClick={onDone}>
        {t('Ich habe ihn gespeichert', 'I’ve saved it')}
      </button>
    </Shell>
  )
}

function AuthScreen() {
  const t = useT()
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
  const [preparing, setPreparing] = useState(false)

  // Mid-registration / setting up encryption (signed in, but no crypto yet).
  const setupMode = !!user && status === 'setup'

  // After registration: set up encryption automatically with the password already
  // entered, so the user is never asked a second time. Survives the gate remount.
  useEffect(() => {
    if (!setupMode || recovery || preparing || !justRegisteredSecret) return
    const secret = justRegisteredSecret
    justRegisteredSecret = null
    setPreparing(true)
    setError(null)
    setup(secret)
      .then(setRecovery)
      .catch((err) => setError(friendly(err, t)))
      .finally(() => setPreparing(false))
  }, [setupMode, recovery, preparing, setup, t])

  if (recovery) return <RecoveryView recovery={recovery} onDone={finishSetup} />
  if (preparing)
    return (
      <Shell>
        <p className="text-center font-script text-3xl text-accent">{t('Fast fertig …', 'Almost done …')}</p>
        <p className="mt-2 text-center text-sm text-muted">
          {t('Verschlüsselung wird eingerichtet.', 'Setting up your encryption.')}
        </p>
      </Shell>
    )

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setInfo(null)
    const mail = email.trim()
    if ((mode === 'register' || setupMode) && pw.length < 8) return setError(t('Master-Passwort min. 8 Zeichen.', 'Master password: at least 8 characters.'))
    if ((mode === 'register' || setupMode) && pw !== confirm) return setError(t('Passwörter stimmen nicht überein.', 'Passwords do not match.'))
    setBusy(true)
    try {
      if (setupMode) {
        setRecovery(await setup(pw))
      } else if (mode === 'register') {
        const authSecret = await deriveAuthSecret(mail, pw)
        justRegisteredSecret = pw
        await signUp(mail, authSecret)
        // Encryption setup runs automatically via the setupMode effect below —
        // no second password prompt, and the recovery key is shown once.
      } else {
        const authSecret = await deriveAuthSecret(mail, pw)
        setPendingSecret(pw)
        await signInPassword(mail, authSecret)
        // CryptoProvider unlocks automatically afterwards with the master password.
      }
    } catch (err) {
      setPendingSecret(null)
      setError(friendly(err, t))
    } finally {
      setBusy(false)
    }
  }

  async function onReset() {
    if (!email.trim()) return setError(t('Bitte zuerst deine E-Mail eingeben.', 'Please enter your email first.'))
    setBusy(true)
    setError(null)
    try {
      await resetPassword(email.trim())
      setInfo(
        t(
          'E-Mail zum Zurücksetzen geschickt. Danach brauchst du zusätzlich deinen Recovery-Key, um die Daten zu entschlüsseln.',
          'Reset email sent. Afterwards you’ll also need your recovery key to decrypt your data.',
        ),
      )
    } catch (err) {
      setError(friendly(err, t))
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
          {setupMode
            ? t('Lege dein Master-Passwort fest.', 'Set your master password.')
            : t('Dein ästhetischer All-in-one-Planner.', 'Your aesthetic all-in-one planner.')}
        </p>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-3 text-left">
        {!setupMode && (
          <label className="block text-sm">
            <span className="text-muted">{t('E-Mail', 'Email')}</span>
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
          <span className="text-muted">{t('Master-Passwort', 'Master password')}</span>
          <div className="mt-1">
            <PasswordField
              value={pw}
              onChange={setPw}
              placeholder={mode === 'register' || setupMode ? t('min. 8 Zeichen', 'min. 8 characters') : t('Master-Passwort', 'Master password')}
              autoComplete={mode === 'register' || setupMode ? 'new-password' : 'current-password'}
              autoFocus
            />
          </div>
        </label>

        {(mode === 'register' || setupMode) && (
          <label className="block text-sm">
            <span className="text-muted">{t('Master-Passwort bestätigen', 'Confirm master password')}</span>
            <div className="mt-1">
              <PasswordField value={confirm} onChange={setConfirm} placeholder={t('wiederholen', 'repeat')} autoComplete="new-password" />
            </div>
          </label>
        )}

        {error && <p className="text-sm text-red-500">{error}</p>}
        {info && <p className="text-sm text-accent">{info}</p>}

        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy
            ? t('Moment…', 'One moment…')
            : setupMode
              ? t('Verschlüsselung aktivieren', 'Enable encryption')
              : mode === 'register'
                ? t('Konto erstellen', 'Create account')
                : t('Anmelden', 'Sign in')}
        </button>

        {!setupMode && (
          <div className="flex flex-col gap-1 pt-1 text-center text-xs">
            <button type="button" className="text-accent hover:underline" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null) }}>
              {mode === 'login' ? t('Neues Konto erstellen', 'Create a new account') : t('Ich habe schon ein Konto', 'I already have an account')}
            </button>
            {mode === 'login' && (
              <button type="button" className="text-muted hover:underline" onClick={onReset}>
                {t('Master-Passwort vergessen?', 'Forgot your master password?')}
              </button>
            )}
            <p className="pt-1 text-muted">
              {t(
                'Ein Passwort für alles. Es verschlüsselt deine Daten Ende-zu-Ende — nur du kannst sie lesen.',
                'One password for everything. It encrypts your data end-to-end — only you can read it.',
              )}
            </p>
          </div>
        )}
      </form>
    </Shell>
  )
}

function UnlockScreen() {
  const t = useT()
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
      setError(t('Master-Passwort falsch.', 'Wrong master password.'))
    } finally {
      setBusy(false)
    }
  }

  async function doRecover(e: React.FormEvent) {
    e.preventDefault()
    if (newPw.length < 8) return setError(t('Neues Master-Passwort min. 8 Zeichen.', 'New master password: at least 8 characters.'))
    setBusy(true)
    setError(null)
    try {
      await recover(recKey, newPw)
    } catch {
      setError(t('Recovery-Key ungültig.', 'Invalid recovery key.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell>
      <p className="flex items-center gap-2 font-script text-3xl text-accent">
        <Lock className="h-6 w-6" /> {t('Entsperren', 'Unlock')}
      </p>
      <p className="mt-1 text-xs text-muted">{user?.email}</p>

      {mode === 'unlock' ? (
        <>
          <form onSubmit={doUnlock} className="mt-4 space-y-3">
            <PasswordField value={pw} onChange={setPw} placeholder={t('Master-Passwort', 'Master password')} autoComplete="current-password" autoFocus />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? t('Entsperre…', 'Unlocking…') : t('Entsperren', 'Unlock')}
            </button>
          </form>
          <button className="mt-3 text-sm text-accent hover:underline" onClick={() => { setMode('recover'); setError(null) }}>
            {t('Master-Passwort vergessen?', 'Forgot your master password?')}
          </button>
        </>
      ) : (
        <>
          <h1 className="mt-2 text-lg">{t('Mit Recovery-Key', 'With recovery key')}</h1>
          <form onSubmit={doRecover} className="mt-3 space-y-3">
            <input className="input font-mono" placeholder="XXXXX-XXXXX-…" value={recKey} onChange={(e) => setRecKey(e.target.value)} autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} autoFocus />
            <PasswordField value={newPw} onChange={setNewPw} placeholder={t('Neues Master-Passwort (min. 8)', 'New master password (min. 8)')} autoComplete="new-password" />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? t('Stelle wieder her…', 'Restoring…') : t('Wiederherstellen', 'Restore')}
            </button>
          </form>
          <button className="mt-3 text-sm text-accent hover:underline" onClick={() => { setMode('unlock'); setError(null) }}>
            {t('Zurück', 'Back')}
          </button>
        </>
      )}

      <button className="mt-4 flex items-center gap-1 text-xs text-muted hover:text-ink" onClick={() => signOut()}>
        <LogOut className="h-3 w-3" /> {t('Abmelden', 'Sign out')}
      </button>
    </Shell>
  )
}

function FirebaseSetupScreen() {
  const t = useT()
  return (
    <Shell>
      <p className="font-script text-4xl text-accent">Plannery</p>
      <h1 className="mt-1 text-xl">{t('Fast fertig — Firebase verbinden', 'Almost done — connect Firebase')}</h1>
      <p className="mt-3 text-sm text-muted">
        {t('Die App läuft, aber es fehlt die Firebase-Konfiguration (Werte in ', 'The app runs, but the Firebase configuration is missing (values in ')}
        <span className="font-medium">.env</span>
        {t(').', ').')}
      </p>
    </Shell>
  )
}
