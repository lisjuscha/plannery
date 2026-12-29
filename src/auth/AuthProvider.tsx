import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  createUserWithEmailAndPassword,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithEmailLink,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth'
import { auth, firebaseConfigured } from '@/firebase'

const EMAIL_KEY = 'plannery:emailForSignIn'

interface AuthState {
  user: User | null
  loading: boolean
  configured: boolean
  sendLink: (email: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signInPassword: (email: string, password: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

function returnUrl(): string {
  // HashRouter: zurück auf die App-Basis. Muss in Firebase Auth autorisiert sein.
  return window.location.origin + import.meta.env.BASE_URL
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!firebaseConfigured || !auth) {
      setLoading(false)
      return
    }

    // Schritt 2 des E-Mail-Link-Flows: Rückkehr über den Magic Link.
    if (isSignInWithEmailLink(auth, window.location.href)) {
      let email = window.localStorage.getItem(EMAIL_KEY)
      if (!email) email = window.prompt('Bitte E-Mail zur Bestätigung eingeben') || ''
      if (email) {
        signInWithEmailLink(auth, email, window.location.href)
          .then(() => {
            window.localStorage.removeItem(EMAIL_KEY)
            // Link-Parameter aus der URL entfernen.
            history.replaceState(null, '', returnUrl())
          })
          .catch((e) => console.error('E-Mail-Link-Login fehlgeschlagen', e))
      }
    }

    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
    return unsub
  }, [])

  const value: AuthState = {
    user,
    loading,
    configured: firebaseConfigured,
    async sendLink(email: string) {
      if (!auth) throw new Error('Auth nicht initialisiert')
      await sendSignInLinkToEmail(auth, email, { url: returnUrl(), handleCodeInApp: true })
      window.localStorage.setItem(EMAIL_KEY, email)
    },
    async signUp(email: string, password: string) {
      if (!auth) throw new Error('Auth nicht initialisiert')
      await createUserWithEmailAndPassword(auth, email, password)
    },
    async signInPassword(email: string, password: string) {
      if (!auth) throw new Error('Auth nicht initialisiert')
      await signInWithEmailAndPassword(auth, email, password)
    },
    async resetPassword(email: string) {
      if (!auth) throw new Error('Auth nicht initialisiert')
      await sendPasswordResetEmail(auth, email)
    },
    async signOut() {
      if (auth) await fbSignOut(auth)
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth muss innerhalb von <AuthProvider> genutzt werden')
  return ctx
}
