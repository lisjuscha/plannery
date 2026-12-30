import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '@/data/firebase'
import { useAuth } from '@/auth/AuthProvider'
import {
  generateMasterKey,
  generateRecoveryKey,
  getMaster,
  setMaster,
  unwrapMaster,
  wrapMaster,
  type Wrapped,
} from './crypto'
import { clearMaster, loadMaster, saveMaster } from './store'

type Status = 'loading' | 'setup' | 'locked' | 'unlocking' | 'unlocked'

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

/** Vom Login-Screen gesetztes Master-Passwort für automatisches Entsperren nach dem Anmelden. */
let pendingSecret: string | null = null
export function setPendingSecret(s: string | null) {
  pendingSecret = s
}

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
  const channelRef = useRef<BroadcastChannel | null>(null)

  // Sperren/Entsperren über alle Tabs synchronisieren.
  useEffect(() => {
    const ch = new BroadcastChannel('plannery-crypto')
    ch.onmessage = (e) => {
      if (e.data?.type === 'lock') {
        setMaster(null)
        setStatus('locked')
      } else if (e.data?.type === 'unlock' && e.data.key) {
        setMaster(e.data.key as CryptoKey)
        setStatus('unlocked')
      }
    }
    channelRef.current = ch
    return () => ch.close()
  }, [])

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
      if (!meta) {
        setStatus('setup')
        return
      }
      // Direkt nach dem Login: mit dem eingegebenen Master-Passwort automatisch entsperren.
      if (pendingSecret) {
        const secret = pendingSecret
        pendingSecret = null
        setStatus('unlocking')
        try {
          const m = await unwrapMaster(meta.pass, secret)
          if (cancelled) return
          setMaster(m)
          await saveMaster(user.uid, m)
          setStatus('unlocked')
          return
        } catch {
          /* fällt unten auf 'locked' zurück */
        }
      }
      if (!cancelled) setStatus('locked')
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
      channelRef.current?.postMessage({ type: 'unlock', key: getMaster() })
    },
    async unlock(passphrase) {
      if (!user) throw new Error('Nicht eingeloggt')
      const meta = await readMeta(user.uid)
      if (!meta) throw new Error('Keine Verschlüsselung eingerichtet')
      const master = await unwrapMaster(meta.pass, passphrase) // wirft bei falscher Passphrase
      setMaster(master)
      await saveMaster(user.uid, master)
      setStatus('unlocked')
      channelRef.current?.postMessage({ type: 'unlock', key: master })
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
      channelRef.current?.postMessage({ type: 'unlock', key: master })
    },
    async lock() {
      if (user) await clearMaster(user.uid).catch(() => {})
      setMaster(null)
      setStatus('locked')
      channelRef.current?.postMessage({ type: 'lock' })
    },
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCrypto(): CryptoState {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useCrypto muss innerhalb von <CryptoProvider> genutzt werden')
  return ctx
}
