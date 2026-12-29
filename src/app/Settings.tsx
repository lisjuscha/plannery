import { useRef, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { Page } from '@/components/ui/Page'
import { useAuth } from '@/auth/AuthProvider'
import { exportBackup, importBackup } from '@/data/backup'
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

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setBusy(true)
    try {
      const count = await importBackup(user.uid, await file.text())
      setMsg(`${count} Einträge importiert.`)
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Import fehlgeschlagen')
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <Page title="Einstellungen" subtitle={user?.email ?? undefined}>
      <div className="space-y-4">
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
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={onImport} />
        </div>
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
