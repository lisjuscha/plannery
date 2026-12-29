import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { AuthGate } from './auth/AuthGate'
import { CryptoProvider } from './crypto/CryptoProvider'
import { CryptoGate } from './crypto/CryptoGate'
import { router } from './app/router'
import './styles/theme.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <AuthGate>
        <CryptoProvider>
          <CryptoGate>
            <RouterProvider router={router} />
          </CryptoGate>
        </CryptoProvider>
      </AuthGate>
    </AuthProvider>
  </React.StrictMode>,
)
