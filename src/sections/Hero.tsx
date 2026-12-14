import { motion, useReducedMotion } from 'framer-motion'
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Portrait } from '../components/Portrait'
import { Logo } from '../components/Logo'
import { useContent } from '../lib/content'
import { gsap } from '../lib/smooth'

const Scene3D = lazy(() => import('../components/Scene3D'))
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}
/** La 3D s'affiche sur les écrans capables (mobiles compris), sauf réduction des animations. */
const can3D = () => {
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return false
  if ((navigator.hardwareConcurrency ?? 4) < 2) return false
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}

export function Hero() {
  const { members, settings } = useContent()
  const root = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const [three] = useState(can3D)
  const [compact] = useState(() => window.matchMedia('(max-width: 1023px)').matches)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-depth]').forEach(el => gsap.to(el, {
        y: -Number(el.dataset.depth), ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      }))
    }, root)
    return () => ctx.revert()
  }, [reduced, members.length])

  const rise = (delay: number) => ({ initial: reduced ? false : { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: .8, ease: [.16, 1, .3, 1] as const } })
  const [first, ...others] = members
  const cols = [others.slice(0, 2), first ? [first] : [], others.slice(2, 4)]
  const rest = others.slice(4)

  return (
    <section id="accueil" tabIndex={-1} ref={root} className="halo relative overflow-hidden pt-24 pb-16 lg:min-h-screen lg:pt-28">
      {three && <div className="absolute inset-x-0 top-0 h-[65vh] lg:inset-0 lg:h-auto" aria-hidden="true"><Quiet><Suspense fallback={null}><Scene3D visible={visible} compact={compact} /></Suspense></Quiet></div>}
      <div className="wrap relative grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <motion.div initial={reduced ? false : { opacity: 0, scale: .7 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .9 }} className="mb-6 w-fit"><Logo className="h-44" /></motion.div>
          <h1 aria-label="Une nouvelle vision, un engagement commun" className="text-[clamp(1.85rem,9.6vw,3.6rem)] font-extrabold leading-[.98] tracking-tight lg:text-[clamp(3rem,4.7vw,4.6rem)]">
            {['UNE NOUVELLE', 'VISION,', 'UN ENGAGEMENT', 'COMMUN'].map((line, i) => (
              <span key={line} aria-hidden="true" className="block overflow-hidden pb-1">
                <motion.span className={`block whitespace-nowrap ${i > 1 ? 'text-bleu' : ''}`} initial={reduced ? false : { y: '105%' }} animate={{ y: 0 }} transition={{ delay: .25 + i * .11, duration: .9, ease: [.16, 1, .3, 1] }}>{line}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p {...rise(.8)} className="mt-6 max-w-md text-lg leading-relaxed text-nuit/80">{settings.intro}</motion.p>
          <motion.div {...rise(.95)} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/equipe" className="btn btn-bleu">DÉCOUVRIR NOTRE ÉQUIPE</Link>
            <Link to="/rejoindre" className="btn btn-or">REJOINDRE LE MOUVEMENT</Link>
          </motion.div>
        </div>

        {/* Composition des portraits : le Délégué Général au centre */}
        <motion.div {...rise(.5)} className="mx-auto w-full max-w-xl">
          <div className="grid grid-cols-[1fr_1.45fr_1fr] items-center gap-2 sm:gap-3">
            {cols.map((col, c) => (
              <div key={c} data-depth={[60, 24, 90][c]} className={`flex flex-col gap-2 sm:gap-3 ${c === 0 ? 'lg:pt-10' : c === 2 ? 'lg:pb-10' : ''}`}>
                {col.map(m => <HeroFace key={m.id} m={m} big={c === 1} />)}
              </div>
            ))}
          </div>
          {rest.length > 0 && <div className="mx-auto mt-3 flex justify-center gap-3">{rest.map(m => <div key={m.id} className="w-[28%]"><HeroFace m={m} /></div>)}</div>}
        </motion.div>
      </div>
    </section>
  )
}

function HeroFace({ m, big = false }: { m: import('../data/types').Member; big?: boolean }) {
  return (
    <Link to={`/equipe/${m.slug}`} preventScrollReset aria-label={`${m.name}, ${m.role}`} className={`group block bg-blanc p-1.5 shadow-[0_24px_50px_-24px_rgb(7_52_92/.45)] arche ${big ? 'ring-2 ring-or' : ''}`}>
      <Portrait member={m} eager className={`arche ${big ? 'aspect-[3/5]' : 'aspect-[3/4]'}`} />
    </Link>
  )
}
