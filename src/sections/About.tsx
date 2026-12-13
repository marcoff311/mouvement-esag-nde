import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { useContent } from '../lib/content'

const tabs = [
  ['history', 'Notre histoire', "Le récit de la naissance du mouvement sera publié ici."],
  ['vision', 'Notre vision', 'La vision du mouvement sera publiée ici.'],
  ['mission', 'Notre mission', 'La mission du mouvement sera publiée ici.'],
  ['values', 'Nos valeurs', 'Les valeurs officielles du mouvement seront publiées ici.'],
  ['commitment', 'Notre engagement', "L'engagement officiel du mouvement sera publié ici."],
] as const

export function About() {
  const { settings } = useContent()
  const [i, setI] = useState(0)
  const [key, label, pending] = tabs[i]
  const text = settings[key]
  return (
    <section id="a-propos" tabIndex={-1} className="py-20 lg:py-32">
      <div className="wrap grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
        <div>
          <h2 className="h2">Qui sommes-nous ?</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-nuit/75">{settings.intro}</p>
          <div role="group" aria-label="Rubriques" className="mt-8 flex flex-wrap gap-2 lg:flex-col lg:items-start lg:gap-0">
            {tabs.map(([k, l], n) => (
              <button key={k} aria-pressed={i === n} onClick={() => setI(n)}
                className="cursor-pointer rounded-full border border-nuit/15 px-4 py-2.5 font-semibold text-nuit/70 transition-all hover:text-bleu aria-pressed:border-bleu aria-pressed:bg-bleu aria-pressed:text-blanc lg:rounded-none lg:border-0 lg:border-l-4 lg:py-3 lg:font-display lg:text-2xl lg:aria-pressed:border-or lg:aria-pressed:bg-transparent lg:aria-pressed:text-bleu">{l}</button>
            ))}
          </div>
        </div>
        <div className="relative min-h-80 overflow-hidden rounded-[2rem] rounded-tr-[10rem] bg-brume p-8 sm:p-14">
          <svg viewBox="0 0 200 200" aria-hidden="true" className="pointer-events-none absolute -right-6 -bottom-10 w-64 opacity-40">
            {[90, 70, 50].map(r => <path key={r} d={`M${100 - r} 200V110a${r} ${r} 0 0 1 ${2 * r} 0v90`} fill="none" stroke="#A7862E" />)}
          </svg>
          <AnimatePresence mode="wait">
            <motion.div key={key} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: .3 }} className="relative">
              <h3 className="text-3xl font-bold text-bleu sm:text-4xl">{label}</h3>
              {text
                ? <p className="mt-6 max-w-prose whitespace-pre-line text-xl leading-relaxed">{text}</p>
                : <p className="a-venir mt-6 max-w-md">{pending}</p>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
