/**
 * Clientseitige Ende-zu-Ende-Verschlüsselung (WebCrypto).
 *
 * Modell: ein zufälliger **Master-Key** verschlüsselt alle Inhalte. Der Master-Key
 * wird doppelt „eingewickelt" gespeichert — mit einem aus der Passphrase abgeleiteten
 * Schlüssel UND mit einem aus dem Recovery-Key abgeleiteten Schlüssel. In Firebase
 * liegen nur diese verschlüsselten Pakete + Zufalls-Salts; Google kann nichts öffnen.
 */

const PBKDF2_ITERATIONS = 600_000
const MIN_ITERATIONS = 100_000
const MAX_ITERATIONS = 10_000_000
const MARKER = '\u0001E1\u0001' // Präfix für verschlüsselte Feldwerte (Feld-Format v1)

const te = new TextEncoder()
const td = new TextDecoder()

// ---- base64 ----
function toB64(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf)
  let s = ''
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i])
  return btoa(s)
}
function fromB64(b64: string): Uint8Array {
  const s = atob(b64)
  const out = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
  return out
}

export interface Wrapped {
  /** Format-Version des gewickelten Schlüssels (2 = mit gespeicherten KDF-Parametern). */
  v?: number
  kdf?: string
  hash?: string
  iter?: number
  salt: string
  iv: string
  ct: string
}

export function randomSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(16))
}

/** Lesbaren Recovery-Key erzeugen (Gruppen à 5 Zeichen, Base32-artig). */
export function generateRecoveryKey(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(20))
  let s = ''
  for (let i = 0; i < bytes.length; i++) {
    s += alphabet[bytes[i] % alphabet.length]
    if ((i + 1) % 5 === 0 && i < bytes.length - 1) s += '-'
  }
  return s
}

async function deriveKEK(
  secret: string,
  salt: Uint8Array,
  iterations: number,
  hash: string,
): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', te.encode(secret) as BufferSource, 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations, hash },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function generateMasterKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt'])
}

/**
 * Leitet aus dem Master-Passwort das Firebase-Login-Geheimnis ab (Bitwarden-Prinzip):
 * ein eigener, vom Verschlüsselungs-Schlüssel getrennter KDF-Zweig (Salt = E-Mail).
 * Firebase/Google sieht nur dieses Login-Geheimnis, nie den Verschlüsselungs-Schlüssel.
 * Deterministisch aus E-Mail + Master-Passwort → kein gespeicherter Salt nötig.
 */
export async function deriveAuthSecret(email: string, masterPassword: string): Promise<string> {
  const salt = te.encode('plannery-auth:' + email.trim().toLowerCase())
  const base = await crypto.subtle.importKey('raw', te.encode(masterPassword.normalize('NFC')) as BufferSource, 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    base,
    256,
  )
  return toB64(new Uint8Array(bits))
}

/** Master-Key mit einem Geheimnis (Passphrase/Recovery-Key) umwickeln.
 *  Neue Wraps verwenden die NFC-normalisierte Passphrase. */
export async function wrapMaster(master: CryptoKey, secret: string): Promise<Wrapped> {
  const salt = randomSalt()
  const kek = await deriveKEK(secret.normalize('NFC'), salt, PBKDF2_ITERATIONS, 'SHA-256')
  const raw = await crypto.subtle.exportKey('raw', master)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, kek, raw)
  return { v: 2, kdf: 'PBKDF2', hash: 'SHA-256', iter: PBKDF2_ITERATIONS, salt: toB64(salt), iv: toB64(iv), ct: toB64(ct) }
}

/** Master-Key auswickeln. Versucht NFC-normalisiert und (für ältere Wraps ohne
 *  Normalisierung) die rohe Passphrase. Wirft nur, wenn beides scheitert. */
export async function unwrapMaster(wrapped: Wrapped, secret: string): Promise<CryptoKey> {
  const iter = wrapped.iter ?? PBKDF2_ITERATIONS
  const hash = wrapped.hash ?? 'SHA-256'
  if (!Number.isFinite(iter) || iter < MIN_ITERATIONS || iter > MAX_ITERATIONS) {
    throw new Error('Ungültige Schlüsselparameter')
  }
  const salt = fromB64(wrapped.salt)
  const ivBuf = fromB64(wrapped.iv) as BufferSource
  const ctBuf = fromB64(wrapped.ct) as BufferSource

  async function attempt(sec: string): Promise<CryptoKey> {
    const kek = await deriveKEK(sec, salt, iter, hash)
    const raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivBuf }, kek, ctBuf)
    return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, true, ['encrypt', 'decrypt'])
  }

  const normalized = secret.normalize('NFC')
  try {
    return await attempt(normalized)
  } catch {
    // Fallback: Wrap wurde vor Einführung der Normalisierung erstellt.
    if (secret === normalized) throw new Error('Entschlüsselung fehlgeschlagen')
    return await attempt(secret)
  }
}

// ---- Feld-Verschlüsselung mit dem Master-Key ----

export function isEncrypted(v: unknown): v is string {
  return typeof v === 'string' && v.startsWith(MARKER)
}

export async function encryptValue(master: CryptoKey, value: unknown): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = te.encode(JSON.stringify(value ?? null))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, master, data as BufferSource)
  return MARKER + toB64(iv) + '.' + toB64(ct)
}

export async function decryptValue(master: CryptoKey, blob: string): Promise<unknown> {
  const body = blob.slice(MARKER.length)
  const [ivb, ctb] = body.split('.')
  const pt = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromB64(ivb) as BufferSource },
    master,
    fromB64(ctb) as BufferSource,
  )
  return JSON.parse(td.decode(pt))
}

// ---- Modulweit verfügbarer Master-Key (gesetzt vom CryptoProvider nach dem Entsperren) ----
let current: CryptoKey | null = null
export function setMaster(key: CryptoKey | null) {
  current = key
}
export function getMaster(): CryptoKey | null {
  return current
}
