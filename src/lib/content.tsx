import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { defaults } from '../data/defaults'
import type { Content } from '../data/types'
import { supabase } from './supabase'

/** Aperçu autonome uniquement : les images sont intégrées dans la page. */
function inline(c: Content): Content {
  const table = (window as { __IMG__?: Record<string, string> }).__IMG__
  if (!table) return c
  return { ...c, members: c.members.map(m => ({ ...m, photo_url: table[m.photo_url] ?? '' })), photos: c.photos.map(p => ({ ...p, url: table[p.url] ?? p.url })) }
}

export async function fetchContent(): Promise<Content> {
  if (!supabase) return inline(defaults)
  const [members, proposals, photos, settings] = await Promise.all([
    supabase.from('members').select('*').order('position'),
    supabase.from('proposals').select('*').order('position'),
    supabase.from('photos').select('*').order('position'),
    supabase.from('settings').select('data').eq('id', 1).maybeSingle(),
  ])
  const error = members.error || proposals.error || photos.error || settings.error
  if (error) throw error
  return {
    members: members.data ?? [],
    proposals: proposals.data ?? [],
    photos: photos.data ?? [],
    settings: { ...defaults.settings, ...(settings.data?.data ?? {}) },
  }
}

const Ctx = createContext<Content & { reload: () => Promise<void>; error: boolean }>({ ...defaults, reload: async () => {}, error: false })

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content>(defaults)
  const [error, setError] = useState(false)
  const reload = useCallback(async () => {
    try { setContent(await fetchContent()); setError(false) }
    catch (e) { console.error(e); setError(true) } // le contenu par défaut reste affiché
  }, [])
  useEffect(() => { void reload() }, [reload])
  return <Ctx.Provider value={{ ...content, reload, error }}>{children}</Ctx.Provider>
}
export const useContent = () => useContext(Ctx)

/** N'accepte que des liens web sûrs. */
export const safeUrl = (u: string) => (/^https?:\/\//i.test(u.trim()) ? u.trim() : '')
export const whatsappUrl = (v: string) => {
  if (safeUrl(v)) return safeUrl(v)
  const digits = v.replace(/\D/g, '')
  return digits.length >= 8 ? `https://wa.me/${digits}` : ''
}
