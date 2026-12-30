import { collection, getDocs, writeBatch } from 'firebase/firestore'
import { deleteUser } from 'firebase/auth'
import { auth, db } from '@/data/firebase'
import { COLLECTIONS } from './collections'
import { clearMaster } from '@/crypto/store'

/**
 * Permanently deletes the signed-in account: first all Firestore data under
 * users/{uid} (while still authenticated - the rules require it), then the local
 * key material and preferences, then the auth account itself.
 *
 * Deleting the auth account may require a recent sign-in. If it does, the data is
 * already gone; the caller should tell the user to sign in again and retry, which
 * then removes the (now empty) account.
 */
export async function deleteAccount(uid: string) {
  if (!db || !auth?.currentUser) throw new Error('Not signed in')

  // 1. Delete every document under users/{uid}, batched.
  for (const name of COLLECTIONS) {
    const snap = await getDocs(collection(db, 'users', uid, name))
    let batch = writeBatch(db)
    let n = 0
    for (const d of snap.docs) {
      batch.delete(d.ref)
      if (++n >= 400) {
        await batch.commit()
        batch = writeBatch(db)
        n = 0
      }
    }
    if (n > 0) await batch.commit()
  }

  // 2. Clear local encryption key + app preferences.
  await clearMaster(uid).catch(() => {})
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith('plannery:')) localStorage.removeItem(k)
  } catch {
    /* ignore */
  }

  // 3. Delete the auth account (triggers sign-out via onAuthStateChanged).
  await deleteUser(auth.currentUser)
}
