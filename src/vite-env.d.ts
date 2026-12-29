/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  readonly VITE_FB_API_KEY?: string
  readonly VITE_FB_AUTH_DOMAIN?: string
  readonly VITE_FB_PROJECT_ID?: string
  readonly VITE_FB_APP_ID?: string
  readonly VITE_FB_MESSAGING_SENDER_ID?: string
  readonly VITE_FB_STORAGE_BUCKET?: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** Build-Zeitstempel (via Vite define). */
declare const __BUILD__: string
