import { useEffect } from 'react'
import { X } from 'lucide-react'

/** Full-screen image viewer. Tap anywhere or press Escape to close. */
export function Lightbox({ src, alt, onClose }: { src: string; alt?: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <img src={src} alt={alt ?? ''} className="max-h-full max-w-full rounded-2xl object-contain" />
      <button
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white"
        style={{ top: 'max(1rem, env(safe-area-inset-top))' }}
        aria-label="Schließen"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  )
}
