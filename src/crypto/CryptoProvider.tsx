import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '@/firebase'
import { useAuth } from '@/auth/AuthProvider'
import {
  generateMasterKey,
  generateRecoveryKey,
  setMaster,
  unwrapMaster,
  wrapMaster,
  type Wrapped,
} from './crypto'
import { clearMaster, loadMaster, saveMaster } from './store'

type Status = 'loading' | 'setup' | 'locked' | 'unlocked'

interface CryptoMeta {
  v: number
  pass: Wrapped
  rec: Wrapped
}

interface CryptoState {
  status: Status
  setup: (passphrase: string) => Promise<string> // gibt Recovery-Key zurück (einmalig)
  finishSetup: () => void // nach Anzeige/Sicherung des Recovery-Keys
  unlock: (passphrase: string) => Promise<void>
  recover: (recoveryKey: string, newPassphrase: string) => Promise<void>
  lock: () => Promise<void>
}

const Ctx = createContext<CryptoState | null>(null)

function metaRef(uid: string) {
  return doc(db!, 'users', uid, 'settings', 'app')
}
async function readMeta(uid: string): Promise<CryptoMeta | null> {
  const snap = await getDoc(metaRef(uid))
  return (snap.data()?.crypto as CryptoMeta) ?? null
}

export function CryptoProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [status, setStatus] = useState<Status>('loading')

  useEffect(() => {
    let cancelled = false
    setMaster(null)
    setStatus('loading')
    if (!user || !db) return
    ;(async () => {
      // Gerät schon entsperrt?
      const persisted = await loadMaster(user.uid).catch(() => undefined)
      if (cancelled) return
      if (persisted) {
        setMaster(persisted)
        setStatus('unlocked')
        return
      }
      const meta = await readMeta(user.uid).catch(() => null)
      if (cancelled) return
      setStatus(meta ? 'locked' : 'setup')
    })()
    return () => {
      cancelled = true
    }
  }, [user?.uid])

  const value: CryptoState = {
    status,
    async setup(passphrase) {
      if (!user) throw new Error('Nicht eingeloggt')
      const master = await generateMasterKey()
      const recoveryKey = generateRecoveryKey()
      const pass = await wrapMaster(master, passphrase)
      const rec = await wrapMaster(master, recoveryKey)
      await setDoc(metaRef(user.uid), { crypto: { v: 1, pass, rec } }, { merge: true })
      setMaster(master)
      await saveMaster(user.uid, master)
      // Status bleibt 'setup', bis der Recovery-Key angezeigt & bestätigt wurde.
      return recoveryKey
    },
    finishSetup() {
      setStatus('unlocked')
    },
    async unlock(passphrase) {
      if (!user) throw new Error('Nicht eingeloggt')
      const meta = await readMeta(user.uid)
      if (!meta) throw new Error('Keine Verschlüsselung eingerichtet')
      const master = await unwrapMaster(meta.pass, passphrase) // wirft bei falscher Passphrase
      setMaster(master)
      await saveMaster(user.uid, master)
      setStatus('unlocked')
    },
    async recover(recoveryKey, newPassphrase) {
      if (!user) throw new Error('Nicht eingeloggt')
      const meta = await readMeta(user.uid)
      if (!meta) throw new Error('Keine Verschlüsselung eingerichtet')
      const master = await unwrapMaster(meta.rec, recoveryKey.trim().toUpperCase())
      const pass = await wrapMaster(master, newPassphrase)
      await setDoc(metaRef(user.uid), { crypto: { ...meta, pass } }, { merge: true })
      setMaster(master)
      await saveMaster(user.uid, master)
      setStatus('unlocked')
    },
    async lock() {
      if (user) await clearMaster(user.uid).catch(() => {})
      setMaster(null)
      setStatus('locked')
    },
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCrypto(): CryptoState {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useCrypto muss innerhalb von <CryptoProvider> genutzt werden')
  return ctx
}
