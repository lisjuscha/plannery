import { describe, it, expect } from 'vitest'
import {
  decryptValue,
  deriveAuthSecret,
  encryptValue,
  generateMasterKey,
  generateRecoveryKey,
  isEncrypted,
  unwrapMaster,
  wrapMaster,
  type Wrapped,
} from './crypto'

describe('Feld-Verschlüsselung (AES-GCM)', () => {
  it('Roundtrip erhält Wert und Typ', async () => {
    const m = await generateMasterKey()
    for (const value of ['', 'Hallo', 42.9, true, null, [1, 'a', false], { amount: 12.5, note: 'Lachs 🐟' }, 'Ümläute & Emojis 😀🌿']) {
      const blob = await encryptValue(m, value)
      expect(isEncrypted(blob)).toBe(true)
      expect(await decryptValue(m, blob)).toEqual(value)
    }
  })

  it('großer Unicode-Text (10k Zeichen)', async () => {
    const m = await generateMasterKey()
    const big = 'ä😀'.repeat(5000)
    expect(await decryptValue(m, await encryptValue(m, big))).toBe(big)
  })

  it('manipulierter Ciphertext scheitert sauber', async () => {
    const m = await generateMasterKey()
    const blob = await encryptValue(m, 'geheim')
    const tampered = blob.slice(0, -2) + (blob.endsWith('A') ? 'B' : 'A')
    await expect(decryptValue(m, tampered)).rejects.toBeDefined()
  })

  it('fremder Schlüssel kann nicht entschlüsseln', async () => {
    const a = await generateMasterKey()
    const b = await generateMasterKey()
    const blob = await encryptValue(a, 'geheim')
    await expect(decryptValue(b, blob)).rejects.toBeDefined()
  })

  it('keine doppelten IVs bei vielen Verschlüsselungen', async () => {
    const m = await generateMasterKey()
    const ivs = new Set<string>()
    for (let i = 0; i < 300; i++) {
      const blob = await encryptValue(m, i)
      const iv = blob.slice(3).split('.')[0]
      ivs.add(iv)
    }
    expect(ivs.size).toBe(300)
  })
})

describe('Master-Key wrap/unwrap (PBKDF2)', () => {
  it('Passphrase UND Recovery-Key öffnen denselben Master', async () => {
    const master = await generateMasterKey()
    const rec = generateRecoveryKey()
    const wPass = await wrapMaster(master, 'meine-passphrase')
    const wRec = await wrapMaster(master, rec)

    const blob = await encryptValue(await unwrapMaster(wPass, 'meine-passphrase'), { x: 1 })
    // via Recovery-Key ausgewickelt → gleicher Klartext
    expect(await decryptValue(await unwrapMaster(wRec, rec), blob)).toEqual({ x: 1 })
  })

  it('speichert Version + KDF-Parameter', async () => {
    const w = await wrapMaster(await generateMasterKey(), 'pw')
    expect(w.v).toBe(2)
    expect(w.iter).toBeGreaterThanOrEqual(600_000)
    expect(w.hash).toBe('SHA-256')
  })

  it('falsche Passphrase wird abgelehnt', async () => {
    const w = await wrapMaster(await generateMasterKey(), 'richtig')
    await expect(unwrapMaster(w, 'falsch')).rejects.toBeDefined()
  })

  it('Altformat ohne Parameter bleibt lesbar (Default 600k)', async () => {
    const master = await generateMasterKey()
    const w = await wrapMaster(master, 'pw')
    // simuliere Altformat: Parameter entfernen
    const legacy: Wrapped = { salt: w.salt, iv: w.iv, ct: w.ct }
    const blob = await encryptValue(master, 'ok')
    expect(await decryptValue(await unwrapMaster(legacy, 'pw'), blob)).toBe('ok')
  })

  it('absurde Iterationszahl wird abgelehnt', async () => {
    const w = await wrapMaster(await generateMasterKey(), 'pw')
    await expect(unwrapMaster({ ...w, iter: 1 }, 'pw')).rejects.toThrow(/Schlüsselparameter/)
  })

  it('keine doppelten Salts', async () => {
    const master = await generateMasterKey()
    const salts = new Set<string>()
    for (let i = 0; i < 8; i++) salts.add((await wrapMaster(master, 'pw')).salt)
    expect(salts.size).toBe(8)
  })
})

describe('Login-Geheimnis aus Master-Passwort', () => {
  it('deterministisch, passwort- und e-mail-abhängig, e-mail case-insensitiv', async () => {
    const a = await deriveAuthSecret('me@x.de', 'pw1')
    expect(await deriveAuthSecret('me@x.de', 'pw1')).toBe(a)
    expect(await deriveAuthSecret('ME@X.DE', 'pw1')).toBe(a)
    expect(await deriveAuthSecret('me@x.de', 'pw2')).not.toBe(a)
    expect(await deriveAuthSecret('other@x.de', 'pw1')).not.toBe(a)
  })
})
