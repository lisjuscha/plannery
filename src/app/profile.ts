import { useEffect, useState } from 'react'
import { useAppSettings } from '@/data/firestore'
import { decryptValue, encryptValue, getMaster, isEncrypted } from '@/crypto/crypto'

/** Anzeigename (Begrüßung). Verschlüsselt in settings/app gespeichert — Google sieht
 *  nur Kauderwelsch. Lesen/Schreiben läuft über den Master-Key (App ist entsperrt). */
export function useDisplayName() {
  const { settings, set } = useAppSettings()
  const [name, setName] = useState('')

  useEffect(() => {
    const raw = settings.name
    let active = true
    if (isEncrypted(raw)) {
      const m = getMaster()
      if (m) {
        decryptValue(m, raw)
          .then((v) => active && setName(typeof v === 'string' ? v : ''))
          .catch(() => active && setName(''))
      } else {
        setName('')
      }
    } else {
      setName(typeof raw === 'string' ? raw : '')
    }
    return () => {
      active = false
    }
  }, [settings.name])

  async function save(n: string) {
    const trimmed = n.trim()
    const m = getMaster()
    await set({ name: m ? await encryptValue(m, trimmed) : trimmed })
  }

  return { name, save }
}
