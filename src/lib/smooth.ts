import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function startSmoothScroll() {
  if (prefersReduced()) return () => {}
  lenis = new Lenis({ lerp: 0.11 })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (t: number) => lenis?.raf(t * 1000)
  gsap.ticker.add(tick)
  return () => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null }
}
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: -72 })
  else el.scrollIntoView()
  el.focus({ preventScroll: true })
}
/** Remet la page en haut lors d'un changement de route. */
export function resetScroll() {
  if (lenis) lenis.scrollTo(0, { immediate: true })
  else window.scrollTo(0, 0)
}
export const lockScroll = (locked: boolean) => {
  document.documentElement.style.overflow = locked ? 'hidden' : ''
  if (locked) lenis?.stop(); else lenis?.start()
}
export { gsap, ScrollTrigger }
