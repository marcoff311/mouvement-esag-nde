import { useEffect, useState } from 'react'

/**
 * Compteur de visites du site.
 * - Une visite est comptée par session de navigation (sessionStorage), pas à chaque page.
 * - Service public Abacus : aucun cookie, aucune donnée personnelle envoyée.
 * - Si le service est injoignable, le compteur ne s'affiche pas (pas d'erreur visible).
 */
const ENDPOINT = 'https://abacus.jasoncameron.dev'
const NAMESPACE = 'mouvement-esag-nde'
const KEY = 'visites'
const SESSION_KEY = 'esag-nde-visite-comptee'

let pending: Promise<number> | null = null

function loadCount(): Promise<number> {
  if (pending) return pending
  pending = (async () => {
    let counted = false
    try { counted = sessionStorage.getItem(SESSION_KEY) === '1' } catch { /* stockage indisponible */ }
    const action = counted ? 'get' : 'hit'
    try { sessionStorage.setItem(SESSION_KEY, '1') } catch { /* stockage indisponible */ }
    const res = await fetch(`${ENDPOINT}/${action}/${NAMESPACE}/${KEY}`, { cache: 'no-store' })
    if (!res.ok) throw new Error(`Compteur indisponible (${res.status})`)
    const data = await res.json() as { value?: unknown }
    const value = Number(data?.value)
    if (!Number.isFinite(value)) throw new Error('Réponse du compteur invalide')
    return value
  })()
  return pending
}

export function VisitorCount() {
  const [count, setCount] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    loadCount()
      .then(value => { if (alive) setCount(value) })
      .catch(() => { if (alive) setFailed(true) })
    return () => { alive = false }
  }, [])

  if (failed) return null

  return (
    <p className="inline-flex min-h-9 items-center gap-2" aria-live="polite" title="Nombre de visites du site">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 text-or-clair" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
      {count === null
        ? <span className="text-blanc/50">…</span>
        : <>
            <strong className="font-bold text-blanc">{count.toLocaleString('fr-FR')}</strong>
            <span>{count > 1 ? 'visites' : 'visite'}</span>
          </>}
    </p>
  )
}
