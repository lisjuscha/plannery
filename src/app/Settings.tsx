import { useRef, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { Page } from '@/components/ui/Page'
import { useAuth } from '@/auth/AuthProvider'
import { exportBackup, importBackup } from '@/data/backup'

export function Settings() {
  const { user } = useAuth()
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
      <div className="card space-y-4 p-6">
        <div>
          <h2 className="text-lg">Backup</h2>
          <p className="mt-1 text-sm text-muted">
            Deine Daten liegen automatisch in der Cloud und kommen nach Login auf jedem Gerät
            zurück. Zusätzlich kannst du sie als Datei sichern.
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
    </Page>
  )
}
