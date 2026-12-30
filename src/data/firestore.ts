import { useEffect, useRef, useState } from 'react'
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type QueryConstraint,
} from 'firebase/firestore'
import { db } from '@/data/firebase'
import { useAuth } from '@/auth/AuthProvider'
import { decryptDoc, encryptDoc } from '@/crypto/fieldConfig'

export interface BaseDoc {
  id: string
  createdAt?: number
  updatedAt?: number
}

function colRef(uid: string, name: string) {
  if (!db) throw new Error('Firestore nicht initialisiert')
  return collection(db, 'users', uid, name)
}

/**
 * Live-Abo auf eine Collection der aktuellen Nutzerin.
 * `sortBy` default: neueste zuerst nach createdAt.
 */
export function useCollection<T extends BaseDoc>(
  name: string,
  constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')],
) {
  const { user } = useAuth()
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  // Constraints sind inline-Arrays → über Signatur stabilisieren.
  const key = useRef('')
  key.current = name + '|' + constraints.map((c) => c.type).join(',')

  useEffect(() => {
    if (!user || !db) {
      setData([])
      setLoading(false)
      return
    }
    setLoading(true)
    const q = query(colRef(user.uid, name), ...constraints)
    const unsub = onSnapshot(
      q,
      (snap) => {
        // Felder clientseitig entschlüsseln, dann setzen.
        Promise.all(
          snap.docs.map(async (d) => ({ id: d.id, ...(await decryptDoc(d.data() as Record<string, unknown>)) })),
        )
          .then((rows) => {
            setData(rows as T[])
            setLoading(false)
          })
          .catch((err) => {
            console.error('Entschlüsselungsfehler', name, err)
            setLoading(false)
          })
      },
      (err) => {
        console.error('Firestore-Abo-Fehler', name, err)
        setLoading(false)
      },
    )
    return unsub
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, key.current])

  return { data, loading }
}

export async function createItem<T extends object>(uid: string, name: string, data: T) {
  const ref = doc(colRef(uid, name))
  const enc = await encryptDoc(name, data as Record<string, unknown>)
  await setDoc(ref, { ...enc, createdAt: Date.now(), updatedAt: serverTimestamp() })
  return ref.id
}

export async function updateItem<T extends object>(
  uid: string,
  name: string,
  id: string,
  patch: Partial<T>,
) {
  const enc = await encryptDoc(name, patch as Record<string, unknown>)
  await updateDoc(doc(colRef(uid, name), id), { ...enc, updatedAt: serverTimestamp() })
}

export async function removeItem(uid: string, name: string, id: string) {
  await deleteDoc(doc(colRef(uid, name), id))
}

/**
 * App-Einstellungen als ein Dokument users/{uid}/settings/app.
 * Für kleine, synchronisierte Schlüssel wie den Kurs-API-Key.
 */
export function useAppSettings() {
  const { user } = useAuth()
  const [settings, setSettings] = useState<Record<string, unknown>>({})
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!user || !db) {
      setSettings({})
      setLoaded(false)
      return
    }
    setLoaded(false)
    return onSnapshot(doc(db, 'users', user.uid, 'settings', 'app'), (snap) => {
      setSettings(snap.data() ?? {})
      setLoaded(true)
    })
  }, [user?.uid])

  async function set(patch: Record<string, unknown>) {
    if (!user || !db) throw new Error('Nicht eingeloggt')
    await setDoc(doc(db, 'users', user.uid, 'settings', 'app'), patch, { merge: true })
  }

  return { settings, set, loaded }
}
export function useRepo<T extends BaseDoc>(
  name: string,
  constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')],
) {
  const { user } = useAuth()
  const { data, loading } = useCollection<T>(name, constraints)
  const uid = user?.uid

  return {
    items: data,
    loading,
    add: (payload: Omit<T, 'id' | 'createdAt' | 'updatedAt'>) => {
      if (!uid) throw new Error('Nicht eingeloggt')
      return createItem(uid, name, payload)
    },
    update: (id: string, patch: Partial<Omit<T, 'id'>>) => {
      if (!uid) throw new Error('Nicht eingeloggt')
      return updateItem(uid, name, id, patch)
    },
    remove: (id: string) => {
      if (!uid) throw new Error('Nicht eingeloggt')
      return removeItem(uid, name, id)
    },
  }
}
