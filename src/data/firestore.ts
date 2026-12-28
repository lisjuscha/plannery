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
import { db } from '@/firebase'
import { useAuth } from '@/auth/AuthProvider'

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
        setData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as object) })) as T[])
        setLoading(false)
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
  await setDoc(ref, { ...data, createdAt: Date.now(), updatedAt: serverTimestamp() })
  return ref.id
}

export async function updateItem<T extends object>(
  uid: string,
  name: string,
  id: string,
  patch: Partial<T>,
) {
  await updateDoc(doc(colRef(uid, name), id), { ...patch, updatedAt: serverTimestamp() })
}

export async function removeItem(uid: string, name: string, id: string) {
  await deleteDoc(doc(colRef(uid, name), id))
}
