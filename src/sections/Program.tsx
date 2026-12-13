import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Tilt } from '../components/Tilt'
import { categories, type CategoryId } from '../data/categories'
import { useContent } from '../lib/content'

const icons: Record<CategoryId, string> = {
  vie: 'M3 10l9-5 9 5-9 5-9-5zm4 3v4c3 2.5 7 2.5 10 0v-4',
  communication: 'M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5',
  culture: 'M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.300l6-.8z',
  solidarite: 'M12 20s-8-4.500-8-10.500a4.500 4.500 0 0 1 8-2.800 4.500 4.500 0 0 1 8 2.800c0 6-8 10.500-8 10.500z',
  numerique: 'M5 5h14v10H5zM2 19h20M10 9l-2 2 2 2m4-4l2 2-2 2',
  representation: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-6 9c0-4 2.500-6 6-6s6 2 6 6m1-9a3 3 0 0 0 0-6m2 9c2 1 3 3 3 6',
}

export function Program() {
  const { proposals } = useContent()
  const [open, setOpen] = useState<CategoryId | null>(null)
  return (
    <section id="engagements" tabIndex={-1} className="py-20 lg:py-32">
      <div className="wrap">
        <h2 className="h2 max-w-3xl">Nos engagements</h2>
        <p className="mt-4 max-w-xl text-lg text-nuit/75">Nos propositions pour améliorer la vie estudiantine à l'ESAG-NDE, classées en six domaines.</p>
        <ul className="mt-12 grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3">
          {categories.map(c => {
            const items = proposals.filter(p => p.category === c.id)
            const isOpen = open === c.id
            return (
              <li key={c.id}>
                <Tilt>
                  <article className={`rounded-3xl border p-7 transition-colors ${isOpen ? 'border-bleu bg-bleu text-blanc' : 'border-nuit/10 bg-blanc hover:border-or'}`}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-12" fill="none" stroke={isOpen ? '#D5B45C' : '#A7862E'} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round"><path d={icons[c.id]} /></svg>
                    <h3 className="mt-6 text-2xl font-bold">{c.label}</h3>
                    <button aria-expanded={isOpen} aria-controls={`p-${c.id}`} onClick={() => setOpen(isOpen ? null : c.id)} className="mt-4 min-h-11 cursor-pointer border-b-2 border-or font-bold">
                      {isOpen ? 'Refermer' : items.length ? `Voir ${items.length} proposition${items.length > 1 ? 's' : ''}` : 'Voir les propositions'}
                    </button>
                    <div id={`p-${c.id}`}>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                            {items.length ? (
                              <ul className="mt-4 space-y-4">
                                {items.map(p => <li key={p.id} className="border-t border-blanc/25 pt-4"><h4 className="text-lg font-bold">{p.title}</h4><p className="mt-1 whitespace-pre-line text-blanc/90">{p.description}</p></li>)}
                              </ul>
                            ) : <p className="mt-4 rounded-xl border border-dashed border-or-clair p-4">Les propositions de ce domaine seront publiées avec le programme officiel.</p>}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </article>
                </Tilt>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
