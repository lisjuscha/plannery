import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { AuthGate } from './auth/AuthGate'
import { CryptoProvider } from './crypto/CryptoProvider'
import { CryptoGate } from './crypto/CryptoGate'
import { router } from './app/router'
import './styles/theme.css'

// Kein React.StrictMode: dessen doppeltes Mount/Unmount im Dev löst einen
// Firestore-Listener-Bug aus (INTERNAL ASSERTION FAILED). Produktion ist nicht betroffen.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <AuthGate>
      <CryptoProvider>
        <CryptoGate>
          <RouterProvider router={router} />
        </CryptoGate>
      </CryptoProvider>
    </AuthGate>
  </AuthProvider>,
)
