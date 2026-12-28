import { collection, doc, getDocs, writeBatch } from 'firebase/firestore'
import { db } from '@/firebase'
import { COLLECTIONS } from './collections'

interface BackupFile {
  app: 'plannery-atelier'
  version: 1
  exportedAt: string
  data: Record<string, Array<Record<string, unknown>>>
}

/** Ganze Nutzerinnen-DB als JSON-Datei herunterladen (manuelles Extra-Backup). */
export async function exportBackup(uid: string): Promise<void> {
  if (!db) throw new Error('Firestore nicht initialisiert')
  const data: BackupFile['data'] = {}
  for (const name of COLLECTIONS) {
    const snap = await getDocs(collection(db, 'users', uid, name))
    data[name] = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  }
  const file: BackupFile = {
    app: 'plannery-atelier',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  }
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `plannery-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

/** JSON-Backup wieder einspielen (merge: überschreibt gleiche IDs). */
export async function importBackup(uid: string, fileText: string): Promise<number> {
  if (!db) throw new Error('Firestore nicht initialisiert')
  const parsed = JSON.parse(fileText) as BackupFile
  if (parsed.app !== 'plannery-atelier') throw new Error('Keine gültige Plannery-Backup-Datei')

  let count = 0
  for (const name of COLLECTIONS) {
    const items = parsed.data[name] ?? []
    // Firestore-Batch max 500 Ops.
    for (let i = 0; i < items.length; i += 400) {
      const batch = writeBatch(db)
      for (const item of items.slice(i, i + 400)) {
        const { id, ...rest } = item as { id: string }
        batch.set(doc(db, 'users', uid, name, id), rest)
        count++
      }
      await batch.commit()
    }
  }
  return count
}
