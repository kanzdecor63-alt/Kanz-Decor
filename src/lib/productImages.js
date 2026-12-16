import { supabase } from './supabase'

export const BUCKET = 'product-images'
export const MAX_INPUT_MB = 15
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIDE = 1600

function loadBitmap(file) {
  if ('createImageBitmap' in window) return createImageBitmap(file)
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read this image.')) }
    img.src = url
  })
}

// Resize to max 1600px on the longest side and convert to WebP so uploads stay fast and light.
async function prepare(file) {
  const bmp = await loadBitmap(file)
  const w = bmp.width, h = bmp.height
  const scale = Math.min(1, MAX_SIDE / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale)
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise(res => canvas.toBlob(res, 'image/webp', 0.85))
  if (blob && blob.size < file.size) return { blob, type: 'image/webp', ext: 'webp' }
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  return { blob: file, type: file.type, ext }
}

export async function uploadProductImage(file) {
  if (!supabase) throw new Error('Supabase is not configured.')
  if (!ALLOWED.includes(file.type)) throw new Error('Please choose a JPG, PNG or WebP image.')
  if (file.size > MAX_INPUT_MB * 1024 * 1024) throw new Error(`Image is too large. Maximum ${MAX_INPUT_MB} MB.`)
  const { blob, type, ext } = await prepare(file)
  const path = `products/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: type, cacheControl: '31536000' })
  if (error) throw new Error(error.message.includes('row-level security')
    ? 'Upload not allowed. Run supabase/storage-product-images.sql and make sure you are signed in as team member.'
    : error.message)
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}

// Returns the storage path if the URL points to our own bucket, else null.
export function storagePathFromUrl(url) {
  if (!url) return null
  const marker = `/storage/v1/object/public/${BUCKET}/`
  const i = url.indexOf(marker)
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length).split('?')[0])
}

// Best-effort cleanup; never throws.
export async function removeProductImage(url) {
  const path = storagePathFromUrl(url)
  if (!path || !supabase) return
  try { await supabase.storage.from(BUCKET).remove([path]) } catch { /* ignore */ }
}
