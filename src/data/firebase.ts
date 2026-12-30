import { initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, connectAuthEmulator, type Auth } from 'firebase/auth'
import {
  initializeFirestore,
  connectFirestoreEmulator,
  persistentLocalCache,
  persistentSingleTabManager,
  type Firestore,
} from 'firebase/firestore'

/** When set (E2E against the Firebase Emulator Suite), use a throwaway demo
 *  project and point Auth/Firestore at the local emulators. No real project or
 *  credentials are involved. */
const useEmulator = import.meta.env.VITE_FB_EMULATOR === '1'

const realCfg = {
  apiKey: import.meta.env.VITE_FB_API_KEY,
  authDomain: import.meta.env.VITE_FB_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FB_PROJECT_ID,
  appId: import.meta.env.VITE_FB_APP_ID,
  messagingSenderId: import.meta.env.VITE_FB_MESSAGING_SENDER_ID,
  storageBucket: import.meta.env.VITE_FB_STORAGE_BUCKET,
}

const demoCfg = {
  apiKey: 'demo',
  authDomain: 'localhost',
  projectId: 'demo-plannery',
  appId: 'demo',
  messagingSenderId: '0',
  storageBucket: 'demo-plannery.appspot.com',
}

const cfg = useEmulator ? demoCfg : realCfg

/** True when the required fields are set (or in emulator mode). Otherwise the
 *  app still starts and shows a setup screen. */
export const firebaseConfigured = useEmulator || Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId)

let app: FirebaseApp | null = null
let authInstance: Auth | null = null
let dbInstance: Firestore | null = null

if (firebaseConfigured) {
  app = initializeApp(cfg as Required<typeof cfg>)
  authInstance = getAuth(app)
  authInstance.languageCode = 'de'
  // Offline-first persistent cache in production; a plain in-memory cache under
  // the emulator (simpler, deterministic, no IndexedDB in the headless browser).
  dbInstance = useEmulator
    ? initializeFirestore(app, { ignoreUndefinedProperties: true })
    : initializeFirestore(app, {
        localCache: persistentLocalCache({ tabManager: persistentSingleTabManager(undefined) }),
        ignoreUndefinedProperties: true,
      })
  if (useEmulator) {
    connectAuthEmulator(authInstance, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(dbInstance, '127.0.0.1', 8080)
  }
}

export const auth = authInstance
export const db = dbInstance
