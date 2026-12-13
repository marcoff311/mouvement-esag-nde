import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Portrait } from '../components/Portrait'
import { Tilt } from '../components/Tilt'
import { useContent } from '../lib/content'

export function Team() {
  const [dg, ...others] = useContent().members
  return (
    <section id="equipe" tabIndex={-1} className="bg-brume py-20 lg:py-32">
      <div className="wrap">
        <h2 className="h2">Notre équipe</h2>
        <p className="mt-4 max-w-xl text-lg text-nuit/75">Les responsables officiels du mouvement. Touchez une carte pour ouvrir la fiche du candidat.</p>

        {dg && (
          <Link to={`/equipe/${dg.slug}`} preventScrollReset className="degrade-anime group mt-12 grid overflow-hidden rounded-3xl text-blanc md:grid-cols-[.85fr_1.15fr]">
            <div className="p-4 sm:p-6"><Portrait member={dg} className="arche mx-auto aspect-[4/5] max-w-sm ring-2 ring-or-clair ring-offset-4 ring-offset-transparent" /></div>
            <div className="flex flex-col justify-center p-7 sm:p-12">
              <p className="w-fit rounded-full bg-or-clair px-4 py-1.5 font-bold text-nuit">{dg.role}</p>
              <h3 className="mt-6 text-4xl font-extrabold leading-none break-words sm:text-6xl">{dg.name}</h3>
              <dl className="mt-8 grid gap-5 border-t border-blanc/25 pt-6 sm:grid-cols-2">
                <div><dt className="text-sm text-blanc/70">Niveau</dt><dd className="text-xl font-semibold">{dg.level}</dd></div>
                <div><dt className="text-sm text-blanc/70">Filière</dt><dd className="text-xl font-semibold">{dg.program}</dd></div>
              </dl>
              <span className="mt-9 w-fit border-b-2 border-or-clair pb-1 font-bold">Voir sa fiche</span>
            </div>
          </Link>
        )}

        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((m, i) => (
            <motion.li key={m.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ delay: (i % 3) * .08 }}>
              <Tilt className="h-full">
                <Link to={`/equipe/${m.slug}`} preventScrollReset className="group flex h-full flex-col rounded-3xl bg-blanc p-3 shadow-[0_30px_60px_-40px_rgb(7_52_92/.5)] ring-1 ring-nuit/5 transition-shadow hover:ring-2 hover:ring-or">
                  <Portrait member={m} className="aspect-[4/4.3] rounded-2xl" />
                  <div className="flex flex-1 flex-col p-4">
                    <p className="font-bold text-or-texte">{m.role}</p>
                    <h3 className="mt-1 text-2xl font-bold break-words">{m.name}</h3>
                    <p className="mt-auto pt-4 text-sm text-nuit/70">{m.level}<br />{m.program}</p>
                  </div>
                </Link>
              </Tilt>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
