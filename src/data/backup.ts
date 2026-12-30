import { collection, doc, getDocs, writeBatch } from 'firebase/firestore'
import { db } from '@/data/firebase'
import { COLLECTIONS } from './collections'

const BACKUP_VERSION = 1

interface BackupFile {
  app: 'plannery'
  version: number
  exportedAt: string
  data: Record<string, Array<Record<string, unknown>>>
}

/** Ganze Nutzerinnen-DB als JSON-Datei herunterladen.
 *  Inhalt ist feldweise verschlüsselt (nur mit deinem Schlüssel lesbar). */
export async function exportBackup(uid: string): Promise<void> {
  if (!db) throw new Error('Firestore nicht initialisiert')
  const data: BackupFile['data'] = {}
  for (const name of COLLECTIONS) {
    const snap = await getDocs(collection(db, 'users', uid, name))
    data[name] = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  }
  const file: BackupFile = { app: 'plannery', version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data }
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `plannery-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export interface ParsedBackup {
  file: BackupFile
  counts: Record<string, number>
  total: number
}

/** Backup-Datei prüfen und Zählung zurückgeben - ohne etwas zu schreiben. */
export function parseBackup(text: string): ParsedBackup {
  let parsed: BackupFile
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('Datei ist kein gültiges JSON')
  }
  if (parsed?.app !== 'plannery') throw new Error('Keine Plannery-Backup-Datei')
  if (typeof parsed.version !== 'number' || parsed.version > BACKUP_VERSION) {
    throw new Error('Backup-Version wird von dieser App-Version nicht unterstützt')
  }
  if (!parsed.data || typeof parsed.data !== 'object') throw new Error('Backup enthält keine Daten')

  const counts: Record<string, number> = {}
  let total = 0
  for (const name of COLLECTIONS) {
    const items = parsed.data[name]
    if (items && !Array.isArray(items)) throw new Error(`Feld „${name}" ist beschädigt`)
    const n = Array.isArray(items) ? items.length : 0
    if (n > 0) counts[name] = n
    total += n
  }
  return { file: parsed, counts, total }
}

/** Geprüftes Backup einspielen (überschreibt gleiche IDs). */
export async function applyBackup(uid: string, file: BackupFile): Promise<number> {
  if (!db) throw new Error('Firestore nicht initialisiert')
  let count = 0
  for (const name of COLLECTIONS) {
    const items = file.data[name] ?? []
    for (let i = 0; i < items.length; i += 400) {
      const batch = writeBatch(db)
      for (const item of items.slice(i, i + 400)) {
        const { id, ...rest } = item as { id: string }
        if (!id) continue
        batch.set(doc(db, 'users', uid, name, id), rest)
        count++
      }
      await batch.commit()
    }
  }
  return count
}
