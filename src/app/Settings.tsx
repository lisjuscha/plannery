import { useEffect, useRef, useState } from 'react'
import { Download, Upload, Lock, Trash2, LogOut, Monitor, Sun, Moon, type LucideIcon } from 'lucide-react'
import { Page } from '@/components/ui/Page'
import { useAuth } from '@/auth/AuthProvider'
import { useDisplayName } from './profile'
import { useTheme, PALETTES, SCRIPT_FONTS, type Mode } from './theme'
import { exportBackup, parseBackup, applyBackup, type ParsedBackup } from '@/data/backup'
import { deleteAccount } from '@/data/account'
import { TOGGLEABLE_MODULES } from './navItems'
import { isEnabled, setModule, useModulePrefs } from './modulePrefs'
import { useCrypto } from '@/crypto/CryptoProvider'
import { useT, useLangMode, setLangMode, type LangMode } from '@/i18n'
import { useAffirmationSource, setAffirmationSource, type AffirmationSource } from './contentPrefs'
import { cn } from '@/lib/cn'

export function Settings() {
  const { user, signOut } = useAuth()
  const t = useT()
  const prefs = useModulePrefs()
  const { lock } = useCrypto()
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<ParsedBackup | null>(null)

  async function onExport() {
    if (!user) return
    setBusy(true)
    try {
      await exportBackup(user.uid)
      setMsg(t('Backup heruntergeladen.', 'Backup downloaded.'))
    } catch (e) {
      setMsg(e instanceof Error ? e.message : t('Export fehlgeschlagen', 'Export failed'))
    } finally {
      setBusy(false)
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (fileRef.current) fileRef.current.value = ''
    if (!file) return
    setMsg(null)
    try {
      setPending(parseBackup(await file.text()))
    } catch (err) {
      setMsg(err instanceof Error ? err.message : t('Datei ungültig', 'Invalid file'))
    }
  }

  async function confirmImport() {
    if (!pending || !user) return
    setBusy(true)
    try {
      await exportBackup(user.uid) // back up current data BEFORE overwriting
      const n = await applyBackup(user.uid, pending.file)
      setMsg(
        t(
          `${n} Einträge importiert. Deine vorherigen Daten wurden zuvor als Sicherung heruntergeladen.`,
          `${n} entries imported. Your previous data was downloaded as a backup first.`,
        ),
      )
      setPending(null)
    } catch (err) {
      setMsg(err instanceof Error ? err.message : t('Import fehlgeschlagen', 'Import failed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page title={t('Einstellungen', 'Settings')} subtitle={user?.email ?? undefined}>
      <div className="space-y-4">
        <ProfileCard />
        <AppearanceCard />
        <ContentCard />
        <div className="card p-6">
          <h2 className="text-lg">{t('Module', 'Modules')}</h2>
          <p className="mt-1 text-sm text-muted">
            {t(
              'Blende Bereiche aus, die du nicht nutzt. Sie verschwinden aus Navigation und Startseite.',
              'Hide areas you don’t use. They disappear from the navigation and home screen.',
            )}
          </p>
          <ul className="mt-4 divide-y divide-line">
            {TOGGLEABLE_MODULES.map((m) => {
              const on = isEnabled(prefs, m.key)
              const label = t(m.label, m.labelEn)
              return (
                <li key={m.key} className="flex items-center justify-between py-3">
                  <span className="flex items-center gap-3">
                    <m.icon className="h-5 w-5 text-accent" strokeWidth={1.75} />
                    {label}
                  </span>
                  <button
                    role="switch"
                    aria-checked={on}
                    aria-label={`${label} ${on ? t('ausschalten', 'off') : t('einschalten', 'on')}`}
                    onClick={() => setModule(m.key, !on)}
                    className={cn(
                      'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-0 p-0 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50',
                      on ? 'bg-accent' : 'bg-line',
                    )}
                  >
                    <span
                      className={cn(
                        'inline-block h-5 w-5 rounded-full bg-white shadow-soft transition-transform',
                        on ? 'translate-x-[1.375rem]' : 'translate-x-[0.125rem]',
                      )}
                    />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-lg">
            <Lock className="h-5 w-5 text-accent" /> {t('Verschlüsselung', 'Encryption')}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {t(
              'Deine Inhalte sind Ende-zu-Ende verschlüsselt, nur mit deiner Passphrase lesbar, auch für Google nicht. „Sperren" verlangt die Passphrase beim nächsten Öffnen neu.',
              'Your content is end-to-end encrypted, readable only with your passphrase, not even by Google. “Lock” requires the passphrase again next time you open the app.',
            )}
          </p>
          <button className="btn-ghost mt-3" onClick={() => lock()}>
            <Lock className="h-4 w-4" /> {t('Dieses Gerät sperren', 'Lock this device')}
          </button>
        </div>

        <div className="card space-y-4 p-6">
          <div>
            <h2 className="text-lg">{t('Backup', 'Backup')}</h2>
            <p className="mt-1 text-sm text-muted">
              {t(
                'Deine Daten liegen automatisch in der Cloud und kommen nach Login auf jedem Gerät zurück. Die Datei-Sicherung enthält die verschlüsselten Inhalte (nur mit deinem Schlüssel lesbar).',
                'Your data lives in the cloud automatically and comes back on any device after sign-in. The file backup contains the encrypted content (readable only with your key).',
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={onExport} disabled={busy}>
              <Download className="h-4 w-4" /> {t('Als Datei exportieren', 'Export as file')}
            </button>
            <button className="btn-ghost" onClick={() => fileRef.current?.click()} disabled={busy}>
              <Upload className="h-4 w-4" /> {t('Aus Datei importieren', 'Import from file')}
            </button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={onFile} />
          </div>
          {pending && (
            <div className="rounded-xl border border-line bg-surface p-4">
              <p className="text-sm font-medium">{t('Import bestätigen', 'Confirm import')}</p>
              <p className="mt-1 text-sm text-muted">
                {t(`${pending.total} Einträge aus der Datei`, `${pending.total} entries from the file`)}
                {Object.keys(pending.counts).length > 0 &&
                  ` (${Object.entries(pending.counts).map(([k, n]) => `${k}: ${n}`).join(', ')})`}
                .{' '}
                {t('Gleiche Einträge werden überschrieben.', 'Matching entries will be overwritten.')}{' '}
                <span className="text-ink">
                  {t(
                    'Vorher wird deine aktuelle Sicherung automatisch heruntergeladen.',
                    'Your current backup will be downloaded automatically first.',
                  )}
                </span>
              </p>
              <div className="mt-3 flex gap-2">
                <button className="btn-primary" onClick={confirmImport} disabled={busy}>
                  {busy ? t('Importiere…', 'Importing…') : t('Importieren', 'Import')}
                </button>
                <button className="btn-ghost" onClick={() => setPending(null)} disabled={busy}>
                  {t('Abbrechen', 'Cancel')}
                </button>
              </div>
            </div>
          )}
          {msg && <p className="text-sm text-accent">{msg}</p>}
        </div>

        <div className="card p-6">
          <h2 className="text-lg">App</h2>
          <p className="mt-1 text-sm text-muted">Plannery · Build {__BUILD__}</p>
          <p className="mt-1 text-xs text-muted">
            {t(
              'Ende-zu-Ende verschlüsselt · schützt deine Inhalte vor Dritten und dem Anbieter. Schützt nicht vor einem kompromittierten Gerät, Schadcode oder einer zu einfachen Passphrase.',
              'End-to-end encrypted · protects your content from third parties and the provider. Does not protect against a compromised device, malware, or a passphrase that is too weak.',
            )}
          </p>
        </div>

        <div className="card p-6">
          <h2 className="text-lg">{t('Konto', 'Account')}</h2>
          {user?.email && <p className="mt-1 text-sm text-muted">{user.email}</p>}
          <button className="btn-ghost mt-3" onClick={() => signOut()}>
            <LogOut className="h-4 w-4" /> {t('Abmelden', 'Sign out')}
          </button>
        </div>

        <DangerCard />
      </div>
    </Page>
  )
}

function DangerCard() {
  const t = useT()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const word = t('LÖSCHEN', 'DELETE')

  async function onDelete() {
    if (!user) return
    setBusy(true)
    setMsg(null)
    try {
      await deleteAccount(user.uid)
      // On success the auth state flips and the app returns to the sign-in screen.
    } catch (err) {
      const code = (err as { code?: string })?.code ?? ''
      if (code.includes('requires-recent-login')) {
        setMsg(
          t(
            'Deine Daten wurden gelöscht. Zum endgültigen Entfernen des Logins bitte abmelden, neu anmelden und direkt danach erneut auf „Konto löschen" tippen.',
            'Your data has been deleted. To remove the sign-in itself, please sign out, sign in again, and tap “Delete account” once more right after.',
          ),
        )
      } else {
        setMsg(err instanceof Error ? err.message : t('Löschen fehlgeschlagen', 'Deletion failed'))
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card border-red-200 p-6">
      <h2 className="flex items-center gap-2 text-lg text-red-500">
        <Trash2 className="h-5 w-5" /> {t('Konto löschen', 'Delete account')}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {t(
          'Löscht unwiderruflich alle deine Daten und dein Konto. Das lässt sich nicht rückgängig machen.',
          'Permanently deletes all your data and your account. This cannot be undone.',
        )}
      </p>

      {!open ? (
        <button className="btn-ghost mt-3 text-red-500 hover:bg-red-50" onClick={() => setOpen(true)}>
          <Trash2 className="h-4 w-4" /> {t('Konto löschen', 'Delete account')}
        </button>
      ) : (
        <div className="mt-3 space-y-2">
          <p className="text-sm">
            {t('Tippe zum Bestätigen ', 'Type ')}
            <span className="font-mono font-semibold">{word}</span>
            {t(' ein:', ' to confirm:')}
          </p>
          <input
            className="input"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
          />
          <div className="flex gap-2">
            <button
              className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              disabled={busy || confirm.trim().toUpperCase() !== word.toUpperCase()}
              onClick={onDelete}
            >
              <Trash2 className="h-4 w-4" /> {busy ? t('Lösche…', 'Deleting…') : t('Endgültig löschen', 'Delete permanently')}
            </button>
            <button className="btn-ghost" onClick={() => { setOpen(false); setConfirm(''); setMsg(null) }} disabled={busy}>
              {t('Abbrechen', 'Cancel')}
            </button>
          </div>
        </div>
      )}
      {msg && <p className="mt-2 text-sm text-red-500">{msg}</p>}
    </div>
  )
}

function ContentCard() {
  const t = useT()
  const source = useAffirmationSource()
  const options: [AffirmationSource, string][] = [
    ['gentle', t('Affirmationen', 'Affirmations')],
    ['bible', t('Bibelverse', 'Bible verses')],
  ]
  return (
    <div className="card p-6">
      <h2 className="text-lg">{t('Inhalte', 'Content')}</h2>
      <p className="mt-1 text-sm text-muted">
        {t('Was dich auf der Startseite begrüßt.', 'What greets you on the home screen.')}
      </p>
      <p className="mb-2 mt-3 text-sm text-muted">{t('Tägliche Worte', 'Daily words')}</p>
      <div className="inline-flex rounded-full border border-line bg-surface p-1">
        {options.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setAffirmationSource(id)}
            className={cn('rounded-full px-4 py-1.5 text-sm transition-colors', source === id ? 'bg-accent text-white' : 'text-muted')}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

function AppearanceCard() {
  const t = useT()
  const { mode, palette, scriptFont, setMode, setPalette, setScriptFont } = useTheme()
  const langMode = useLangMode()
  const modes: [Mode, LucideIcon, string][] = [
    ['system', Monitor, t('System', 'System')],
    ['light', Sun, t('Hell', 'Light')],
    ['dark', Moon, t('Dunkel', 'Dark')],
  ]
  const langs: [LangMode, string][] = [
    ['system', t('System', 'System')],
    ['de', 'Deutsch'],
    ['en', 'English'],
  ]
  return (
    <div className="card p-6">
      <h2 className="text-lg">{t('Erscheinungsbild', 'Appearance')}</h2>
      <p className="mt-1 text-sm text-muted">
        {t(
          'Standard folgt deinem iOS-Modus. Du kannst umschalten und eine Palette wählen.',
          'Default follows your iOS mode. You can switch it and pick a palette.',
        )}
      </p>

      <div className="mt-3 inline-flex gap-1 rounded-full border border-line bg-surface p-1">
        {modes.map(([id, Icon, label]) => (
          <button
            key={id}
            onClick={() => setMode(id)}
            aria-label={label}
            aria-pressed={mode === id}
            className={cn('flex h-9 w-11 items-center justify-center rounded-full transition-colors', mode === id ? 'bg-accent text-white' : 'text-muted')}
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>

      <p className="mb-2 mt-4 text-sm text-muted">{t('Sprache', 'Language')}</p>
      <div className="inline-flex rounded-full border border-line bg-surface p-1">
        {langs.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setLangMode(id)}
            className={cn('rounded-full px-4 py-1.5 text-sm transition-colors', langMode === id ? 'bg-accent text-white' : 'text-muted')}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="mb-2 mt-4 text-sm text-muted">{t('Farbpalette', 'Colour palette')}</p>
      <div className="flex flex-wrap gap-2.5">
        {PALETTES.map((p) => (
          <button
            key={p.id}
            onClick={() => setPalette(p.id)}
            aria-label={t(p.name, p.nameEn)}
            aria-pressed={palette === p.id}
            className={cn('flex items-center gap-1 rounded-full border-2 p-1.5 transition-colors', palette === p.id ? 'border-accent' : 'border-transparent hover:border-line')}
          >
            {p.dots.map((c, i) => (
              <span key={i} className="h-5 w-5 rounded-full border border-black/10" style={{ background: c }} />
            ))}
          </button>
        ))}
      </div>

      <p className="mb-2 mt-4 text-sm text-muted">{t('Überschriften-Schrift', 'Heading font')}</p>
      <div className="flex flex-wrap gap-2">
        {SCRIPT_FONTS.map((f) => (
          <button
            key={f.id}
            onClick={() => setScriptFont(f.id)}
            className={cn(
              'rounded-xl border px-4 py-1.5 text-2xl leading-none transition-colors',
              scriptFont === f.id ? 'border-accent bg-accent-soft text-accent' : 'border-line text-ink hover:bg-accent-soft/50',
            )}
            style={{ fontFamily: f.family }}
            aria-pressed={scriptFont === f.id}
            aria-label={f.name}
          >
            {f.name}
          </button>
        ))}
      </div>
    </div>
  )
}

function ProfileCard() {
  const t = useT()
  const { name, save } = useDisplayName()
  const [val, setVal] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => setVal(name), [name])

  async function onSave() {
    setBusy(true)
    try {
      await save(val)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card p-6">
      <h2 className="text-lg">{t('Profil', 'Profile')}</h2>
      <p className="mt-1 text-sm text-muted">
        {t('Mit diesem Namen wirst du auf der Startseite begrüßt.', 'You’ll be greeted with this name on the home screen.')}
      </p>
      <div className="mt-3 flex gap-2">
        <input
          className="input flex-1"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder={t('Dein Name', 'Your name')}
          autoComplete="given-name"
        />
        <button className="btn-primary" onClick={onSave} disabled={busy}>
          {saved ? t('Gespeichert', 'Saved') : t('Speichern', 'Save')}
        </button>
      </div>
    </div>
  )
}
