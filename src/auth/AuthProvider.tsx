import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth'
import { auth, firebaseConfigured } from '@/data/firebase'

interface AuthState {
  user: User | null
  loading: boolean
  configured: boolean
  signUp: (email: string, password: string) => Promise<void>
  signInPassword: (email: string, password: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!firebaseConfigured || !auth) {
      setLoading(false)
      return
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
