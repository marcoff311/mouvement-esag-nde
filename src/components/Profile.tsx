import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useContent } from '../lib/content'
import { Modal } from './Modal'
import { Portrait } from './Portrait'

export function Profile() {
  const { slug } = useParams()
  const { members } = useContent()
  const navigate = useNavigate()
  const location = useLocation()
  const i = members.findIndex(m => m.slug === slug)
  const m = members[i]
  const close = () => (location.key === 'default' ? navigate('/equipe', { replace: true, preventScrollReset: true }) : navigate(-1))

  useEffect(() => {
    if (!m) return
    const previous = document.title
    document.title = `${m.name}, ${m.role} | MOUVEMENT ESAG-NDE`
    return () => { document.title = previous }
  }, [m])

  const other = (d: number) => members[(i + d + members.length) % members.length]
  return (
    <Modal label={m ? `Fiche de ${m.name}` : 'Fiche introuvable'} onClose={close} className="w-[min(60rem,calc(100vw-1.5rem))]">
      <motion.div initial={{ opacity: 0, y: 40, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="relative max-h-[92dvh] overflow-y-auto rounded-3xl bg-blanc text-nuit" data-lenis-prevent>
        <button onClick={close} autoFocus aria-label="Fermer la fiche" className="absolute top-3 right-3 z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-blanc text-2xl shadow">×</button>
        {!m ? <p className="p-10 text-lg">Cette fiche n'existe pas ou a été retirée.</p> : (
          <div className="grid md:grid-cols-2">
            <Portrait member={m} eager className="aspect-[4/5] md:aspect-auto md:min-h-[34rem]" />
            <div className="flex flex-col p-7 sm:p-10">
              <p className="pr-12 text-lg font-bold text-or-texte">{m.role}</p>
              <h2 className="mt-2 text-4xl font-extrabold leading-none break-words sm:text-5xl">{m.name}</h2>
              <dl className="mt-8 divide-y divide-nuit/10 border-y border-nuit/10">
                <div className="py-4"><dt className="text-sm text-nuit/60">Niveau</dt><dd className="text-lg font-semibold">{m.level}</dd></div>
                <div className="py-4"><dt className="text-sm text-nuit/60">Filière</dt><dd className="text-lg font-semibold">{m.program}</dd></div>
              </dl>
              <h3 className="mt-7 text-xl font-bold text-bleu">Présentation</h3>
              {m.bio ? <p className="mt-2 whitespace-pre-line leading-relaxed">{m.bio}</p> : <p className="a-venir mt-3">La présentation personnelle sera ajoutée prochainement.</p>}
              <nav aria-label="Autres candidats" className="mt-auto flex justify-between gap-3 pt-8">
                <Link className="btn btn-ligne" replace state={location.state} preventScrollReset to={`/equipe/${other(-1).slug}`}>Précédent</Link>
                <Link className="btn btn-bleu" replace state={location.state} preventScrollReset to={`/equipe/${other(1).slug}`}>Suivant</Link>
              </nav>
            </div>
          </div>
        )}
      </motion.div>
    </Modal>
  )
}
