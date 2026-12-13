import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect } from 'react'
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom'
import { Nav } from './components/Nav'
import { resetScroll, startSmoothScroll } from './lib/smooth'
import { Footer } from './sections/Footer'

export default function Layout() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  const outlet = useOutlet()
  const reduced = useReducedMotion()
  // Les fiches équipe s'ouvrent en modale : on ne rejoue pas la transition de page.
  const page = pathname.startsWith('/equipe/') ? '/equipe' : pathname

  useEffect(() => startSmoothScroll(), [])
  useEffect(() => {
    // On remonte en haut à chaque nouvelle page, sauf retour arrière et fiches équipe (modale).
    if (navigationType !== 'POP' && !pathname.startsWith('/equipe/')) resetScroll()
  }, [pathname, navigationType])

  return (
    <>
      <a href="#contenu" onClick={e => { e.preventDefault(); document.getElementById('contenu')?.focus() }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-nuit focus:p-3 focus:text-blanc">Aller au contenu</a>
      <Nav />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={page}
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -12 }}
          transition={{ duration: .28, ease: [.16, 1, .3, 1] }}
        >
          <main id="contenu" tabIndex={-1} className={pathname === '/' ? '' : 'pt-18'}>{outlet}</main>
        </motion.div>
      </AnimatePresence>
      <Footer />
    </>
  )
}
