import { initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import {
  initializeFirestore,
  persistentLocalCache,
  persistentSingleTabManager,
  type Firestore,
} from 'firebase/firestore'

const cfg = {
  apiKey: import.meta.env.VITE_FB_API_KEY,
  authDomain: import.meta.env.VITE_FB_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FB_PROJECT_ID,
  appId: import.meta.env.VITE_FB_APP_ID,
  messagingSenderId: import.meta.env.VITE_FB_MESSAGING_SENDER_ID,
  storageBucket: import.meta.env.VITE_FB_STORAGE_BUCKET,
}

/** True nur, wenn die Pflichtfelder gesetzt sind. Erlaubt, die App ohne
 *  fertiges Firebase-Projekt zu starten (zeigt dann einen Setup-Screen). */
export const firebaseConfigured = Boolean(
  cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId,
)

let app: FirebaseApp | null = null
let authInstance: Auth | null = null
let dbInstance: Firestore | null = null

if (firebaseConfigured) {
  app = initializeApp(cfg as Required<typeof cfg>)
  authInstance = getAuth(app)
  authInstance.languageCode = 'de' // Login-Mails (Magic Link) auf Deutsch
  // Offline-first: lokaler Cache + Sync über mehrere Tabs.
  // ignoreUndefinedProperties: leere Optional-Felder (undefined) werden weggelassen
  // statt den Schreibvorgang abzulehnen.
  dbInstance = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentSingleTabManager(undefined) }),
    ignoreUndefinedProperties: true,
  })
}

export const auth = authInstance
export const db = dbInstance
