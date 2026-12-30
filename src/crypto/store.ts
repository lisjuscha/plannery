/** Persistiert den (entsperrten) Master-Key pro Gerät in IndexedDB.
 *  CryptoKey wird via structured clone gespeichert - die rohen Bytes sind so nicht
 *  trivial aus dem Storage lesbar, und das Gerät bleibt entsperrt. „Sperren" löscht ihn. */

const DB_NAME = 'plannery-crypto'
const STORE = 'keys'

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await openDB()
  return new Promise<T>((resolve, reject) => {
    const t = db.transaction(STORE, mode)
    const req = fn(t.objectStore(STORE))
    req.onsuccess = () => resolve(req.result as T)
    req.onerror = () => reject(req.error)
  })
}

export const saveMaster = (uid: string, key: CryptoKey) => tx<void>('readwrite', (s) => s.put(key, uid))
export const loadMaster = (uid: string) => tx<CryptoKey | undefined>('readonly', (s) => s.get(uid))
export const clearMaster = (uid: string) => tx<void>('readwrite', (s) => s.delete(uid))
