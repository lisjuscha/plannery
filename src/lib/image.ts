/**
 * Bild client-seitig verkleinern/komprimieren, damit es als Base64 in ein
 * Firestore-Dokument passt (Doc-Limit 1 MiB). Gibt einen data:-URL zurück.
 */
export async function compressImage(
  file: File | Blob,
  maxEdge = 1024,
  quality = 0.72,
): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context nicht verfügbar')
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()

  // JPEG ist für Fotos am kompaktesten.
  let dataUrl = canvas.toDataURL('image/jpeg', quality)

  // Falls immer noch zu groß (> ~900 KB base64), Qualität schrittweise senken.
  let q = quality
  while (dataUrl.length > 900_000 && q > 0.3) {
    q -= 0.1
    dataUrl = canvas.toDataURL('image/jpeg', q)
  }
  return dataUrl
}
