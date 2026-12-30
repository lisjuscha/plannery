import { useEffect, useState } from 'react'
import { useAppSettings } from '@/data/firestore'
import { decryptValue, encryptValue, getMaster, isEncrypted } from '@/crypto/crypto'

/** Anzeigename (Begrüßung). Verschlüsselt in settings/app gespeichert — Google sieht
 *  nur Kauderwelsch. Lesen/Schreiben läuft über den Master-Key (App ist entsperrt). */
export function useDisplayName() {
  const { settings, set, loaded } = useAppSettings()
  const [name, setName] = useState('')
  // ready = we know the final name (decrypted or confirmed absent); avoids an
  // email-prefix flash before the encrypted name resolves.
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const raw = settings.name
    let active = true
    if (isEncrypted(raw)) {
      const m = getMaster()
      if (m) {
        decryptValue(m, raw)
          .then((v) => active && (setName(typeof v === 'string' ? v : ''), setReady(true)))
          .catch(() => active && (setName(''), setReady(true)))
      } else {
        setName('')
        setReady(true)
      }
    } else {
      setName(typeof raw === 'string' ? raw : '')
      setReady(loaded)
    }
    return () => {
      active = false
    }
  }, [settings.name, loaded])

  async function save(n: string) {
    const trimmed = n.trim()
    const m = getMaster()
    await set({ name: m ? await encryptValue(m, trimmed) : trimmed })
  }

  return { name, save, ready }
}
