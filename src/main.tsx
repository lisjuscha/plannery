import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { CryptoProvider } from './crypto/CryptoProvider'
import { AccountGate } from './app/AccountGate'
import { ErrorBoundary } from './app/ErrorBoundary'
import { router } from './app/router'
import './styles/theme.css'

// Persistenten Speicher anfragen (schützt IndexedDB-/Firestore-Cache vor Verdrängung).
if (navigator.storage?.persist) {
  navigator.storage.persisted().then((p) => {
    if (!p) navigator.storage.persist().catch(() => {})
  })
}

// Kein React.StrictMode: dessen doppeltes Mount/Unmount im Dev löst einen
// Firestore-Listener-Bug aus (INTERNAL ASSERTION FAILED). Produktion ist nicht betroffen.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <AuthProvider>
      <CryptoProvider>
        <AccountGate>
          <RouterProvider router={router} />
        </AccountGate>
      </CryptoProvider>
    </AuthProvider>
  </ErrorBoundary>,
)
