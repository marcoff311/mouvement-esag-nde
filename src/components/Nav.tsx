import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { lockScroll } from '../lib/smooth'
import { Logo } from './Logo'

export const links = [
  ['accueil', 'Accueil'], ['a-propos', 'À propos'], ['equipe', 'Notre équipe'],
  ['engagements', 'Nos engagements'], ['galerie', 'Galerie'], ['contact', 'Contact'],
] as const

export const pathOf = (id: string) => (id === 'accueil' ? '/' : `/${id}`)

export function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()

  const isActive = (id: string) => pathname === pathOf(id) || pathname.startsWith(`${pathOf(id)}/`)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 16)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [pathname])
  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', key)
    return () => { lockScroll(false); window.removeEventListener('keydown', key) }
  }, [open])

  const close = () => { setOpen(false); lockScroll(false) }
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors ${scrolled || open ? 'bg-blanc/95 shadow-[0_1px_0_rgb(7_52_92/.1)] backdrop-blur' : ''}`}>
      <nav aria-label="Navigation principale" className="wrap flex h-18 items-center justify-between gap-4">
        <Link to="/" onClick={close} className="flex items-center gap-3 font-display font-bold leading-tight">
          <Logo symbol className="h-12" /><span className="text-sm sm:text-base">MOUVEMENT<br />ESAG-NDE</span>
        </Link>
        <ul className="hidden items-center gap-6 text-sm font-semibold xl:flex">
          {links.map(([id, label]) => (
            <li key={id}><Link to={pathOf(id)} aria-current={isActive(id) ? 'page' : undefined}
              className="border-b-2 border-transparent py-2 transition-colors hover:text-bleu aria-[current]:border-or aria-[current]:text-bleu">{label}</Link></li>
          ))}
        </ul>
        <Link to="/rejoindre" className="btn btn-or hidden md:inline-flex md:ml-auto xl:ml-0">REJOINDRE LE MOUVEMENT</Link>
        <button type="button" className="grid size-12 place-items-center rounded-full border border-nuit/20 xl:hidden" aria-expanded={open} aria-controls="menu-mobile" aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setOpen(!open)}>
          <span className="relative block h-3.5 w-5">
            <span className={`absolute left-0 h-0.5 w-5 bg-nuit transition-all ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
            <span className={`absolute left-0 h-0.5 w-5 bg-nuit transition-all ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
          </span>
        </button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div id="menu-mobile" data-lenis-prevent initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            className="h-[calc(100dvh-4.5rem)] overflow-y-auto bg-blanc xl:hidden">
            <ul className="wrap py-4">
              {links.map(([id, label]) => (
                <li key={id} className="border-b border-nuit/10"><Link to={pathOf(id)} onClick={close} aria-current={isActive(id) ? 'page' : undefined} className="block py-4 font-display text-2xl font-bold aria-[current]:text-bleu">{label}</Link></li>
              ))}
              <li className="pt-6"><Link to="/rejoindre" onClick={close} className="btn btn-or w-full">REJOINDRE LE MOUVEMENT</Link></li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
