/**
 * On-device background removal for closet items. Runs entirely in the browser
 * (@imgly/background-removal, WASM) — the photo never leaves the device; only the
 * model weights are fetched once from a CDN. Returns a transparent PNG data URL,
 * downscaled to fit comfortably inside a Firestore document (< 1 MiB).
 */
export async function removeBg(file: Blob, maxEdge = 768): Promise<string> {
  const { removeBackground } = await import('@imgly/background-removal')
  const cut = await removeBackground(file) // Blob: PNG with alpha

  const bitmap = await createImageBitmap(cut)
  let edge = Math.min(maxEdge, Math.max(bitmap.width, bitmap.height))
  try {
    for (;;) {
      const scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height))
      const w = Math.round(bitmap.width * scale)
      const h = Math.round(bitmap.height * scale)
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas 2D context nicht verfügbar')
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(bitmap, 0, 0, w, h)
      const url = canvas.toDataURL('image/png') // PNG keeps transparency
      if (url.length < 900_000 || edge <= 320) return url
      edge = Math.round(edge * 0.8)
    }
  } finally {
    bitmap.close()
  }
}
