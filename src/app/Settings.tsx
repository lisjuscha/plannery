import { useEffect, useRef, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { Page } from '@/components/ui/Page'
import { useAuth } from '@/auth/AuthProvider'
import { useDisplayName } from './profile'
import { useTheme, PALETTES, type Mode } from './theme'
import { exportBackup, parseBackup, applyBackup, type ParsedBackup } from '@/data/backup'
import { TOGGLEABLE_MODULES } from './navItems'
import { isEnabled, setModule, useModulePrefs } from './modulePrefs'
import { useCrypto } from '@/crypto/CryptoProvider'
import { Lock } from 'lucide-react'
import { cn } from '@/lib/cn'

export function Settings() {
  const { user } = useAuth()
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
      setMsg('Backup heruntergeladen.')
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Export fehlgeschlagen')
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
      setMsg(err instanceof Error ? err.message : 'Datei ungültig')
    }
  }

  async function confirmImport() {
    if (!pending || !user) return
    setBusy(true)
    try {
      await exportBackup(user.uid) // Sicherung der aktuellen Daten VOR dem Überschreiben
      const n = await applyBackup(user.uid, pending.file)
      setMsg(`${n} Einträge importiert. Deine vorherigen Daten wurden zuvor als Sicherung heruntergeladen.`)
      setPending(null)
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Import fehlgeschlagen')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page title="Einstellungen" subtitle={user?.email ?? undefined}>
      <div className="space-y-4">
        <ProfileCard />
        <AppearanceCard />
        <div className="card p-6">
          <h2 className="text-lg">Module</h2>
          <p className="mt-1 text-sm text-muted">
            Blende Bereiche aus, die du nicht nutzt — sie verschwinden aus Navigation und Startseite.
          </p>
          <ul className="mt-4 divide-y divide-line">
            {TOGGLEABLE_MODULES.map((m) => {
              const on = isEnabled(prefs, m.key)
              return (
                <li key={m.key} className="flex items-center justify-between py-3">
                  <span className="flex items-center gap-3">
                    <m.icon className="h-5 w-5 text-accent" strokeWidth={1.75} />
                    {m.label}
                  </span>
                  <button
                    role="switch"
                    aria-checked={on}
                    aria-label={`${m.label} ${on ? 'ausschalten' : 'einschalten'}`}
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
            <Lock className="h-5 w-5 text-accent" /> Verschlüsselung
          </h2>
          <p className="mt-1 text-sm text-muted">
            Deine Inhalte sind Ende-zu-Ende verschlüsselt — nur mit deiner Passphrase lesbar, auch
            für Google nicht. „Sperren" verlangt die Passphrase beim nächsten Öffnen neu.
          </p>
          <button className="btn-ghost mt-3" onClick={() => lock()}>
            <Lock className="h-4 w-4" /> Dieses Gerät sperren
          </button>
        </div>

        <div className="card space-y-4 p-6">
        <div>
          <h2 className="text-lg">Backup</h2>
          <p className="mt-1 text-sm text-muted">
            Deine Daten liegen automatisch in der Cloud und kommen nach Login auf jedem Gerät
            zurück. Die Datei-Sicherung enthält die verschlüsselten Inhalte (nur mit deinem
            Schlüssel lesbar).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={onExport} disabled={busy}>
            <Download className="h-4 w-4" /> Als Datei exportieren
          </button>
          <button className="btn-ghost" onClick={() => fileRef.current?.click()} disabled={busy}>
            <Upload className="h-4 w-4" /> Aus Datei importieren
          </button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={onFile} />
        </div>
        {pending && (
          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="text-sm font-medium">Import bestätigen</p>
            <p className="mt-1 text-sm text-muted">
              {pending.total} Einträge aus der Datei
              {Object.keys(pending.counts).length > 0 && ` (${Object.entries(pending.counts).map(([k, n]) => `${k}: ${n}`).join(', ')})`}.
              Gleiche Einträge werden überschrieben. <span className="text-ink">Vorher wird deine aktuelle Sicherung automatisch heruntergeladen.</span>
            </p>
            <div className="mt-3 flex gap-2">
              <button className="btn-primary" onClick={confirmImport} disabled={busy}>
                {busy ? 'Importiere…' : 'Importieren'}
              </button>
              <button className="btn-ghost" onClick={() => setPending(null)} disabled={busy}>
                Abbrechen
              </button>
            </div>
          </div>
        )}
        {msg && <p className="text-sm text-accent">{msg}</p>}
        </div>

        <div className="card p-6">
          <h2 className="text-lg">App</h2>
          <p className="mt-1 text-sm text-muted">
            Plannery · Build {__BUILD__}
          </p>
          <p className="mt-1 text-xs text-muted">
            Ende-zu-Ende verschlüsselt · schützt deine Inhalte vor Dritten und dem Anbieter. Schützt
            nicht vor einem kompromittierten Gerät, Schadcode oder einer zu einfachen Passphrase.
          </p>
        </div>
      </div>
    </Page>
  )
}

function AppearanceCard() {
  const { mode, palette, setMode, setPalette } = useTheme()
  const modes: [Mode, string][] = [
    ['system', 'System'],
    ['light', 'Hell'],
    ['dark', 'Dunkel'],
  ]
  return (
    <div className="card p-6">
      <h2 className="text-lg">Erscheinungsbild</h2>
      <p className="mt-1 text-sm text-muted">
        Standard folgt deinem iOS-Modus. Du kannst umschalten und eine Farbpalette wählen.
      </p>
      <div className="mt-3 inline-flex rounded-full border border-line bg-surface p-1">
        {modes.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setMode(id)}
            className={cn('rounded-full px-4 py-1.5 text-sm transition-colors', mode === id ? 'bg-accent text-white' : 'text-muted')}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mb-2 mt-4 text-sm text-muted">Farbpalette</p>
      <div className="flex flex-wrap gap-2">
        {PALETTES.map((p) => (
          <button
            key={p.id}
            onClick={() => setPalette(p.id)}
            className={cn(
              'flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors',
              palette === p.id ? 'border-accent bg-accent-soft' : 'border-line hover:bg-accent-soft/50',
            )}
            aria-pressed={palette === p.id}
          >
            <span className="h-4 w-4 rounded-full" style={{ background: p.swatch }} />
            {p.name}
          </button>
        ))}
      </div>
    </div>
  )
}

function ProfileCard() {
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
      <h2 className="text-lg">Profil</h2>
      <p className="mt-1 text-sm text-muted">Mit diesem Namen wirst du auf der Startseite begrüßt.</p>
      <div className="mt-3 flex gap-2">
        <input
          className="input flex-1"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="Dein Name"
          autoComplete="given-name"
        />
        <button className="btn-primary" onClick={onSave} disabled={busy}>
          {saved ? 'Gespeichert' : 'Speichern'}
        </button>
      </div>
    </div>
  )
}
