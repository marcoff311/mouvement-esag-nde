import { supabase } from '../lib/supabase'

/** Réduit les grandes photos (proportions conservées) avant envoi. */
async function optimise(file: File): Promise<Blob> {
  const img = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale)
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  return new Promise((res, rej) => canvas.toBlob(b => (b ? res(b) : rej(new Error('Image illisible.'))), 'image/webp', .85))
}

export async function upload(file: File, folder: string, compress = true) {
  const blob = compress ? await optimise(file) : file
  if (blob.size > 5 * 1024 * 1024) throw new Error('Image trop lourde (5 Mo maximum).')
  const ext = blob.type.split('/')[1]
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase!.storage.from('photos').upload(path, blob, { contentType: blob.type, cacheControl: '31536000' })
  if (error) throw new Error(`Envoi refusé : ${error.message}`)
  return supabase!.storage.from('photos').getPublicUrl(path).data.publicUrl
}

export async function removeFile(url: string) {
  const path = url.split('/object/public/photos/')[1]
  if (path) await supabase!.storage.from('photos').remove([path])
}
