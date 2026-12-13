import { Link } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { VisitorCount } from '../components/VisitorCount'
import { links, pathOf } from '../components/Nav'
import { useSocials } from './Contact'

export function Footer() {
  const socials = useSocials().filter(([, h]) => h)
  return (
    <footer className="border-t-4 border-or bg-nuit py-16 text-blanc">
      <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="w-fit rounded-2xl bg-blanc p-4"><Logo className="h-40" /></div>
          <p className="mt-4 font-display text-2xl font-bold">MOUVEMENT ESAG-NDE</p>
          <p className="mt-1 text-lg font-semibold text-or-clair">Magna Lux</p>
          <p className="mt-2 max-w-sm text-blanc/75">Mouvement étudiant candidat aux élections du Comité Général de l'ESAG-NDE.</p>
          <Link to="/rejoindre" className="btn btn-or mt-6">REJOINDRE LE MOUVEMENT</Link>
        </div>
        <ul className="space-y-1">{links.map(([id, l]) => <li key={id}><Link to={pathOf(id)} className="inline-flex min-h-9 items-center hover:text-or-clair">{l}</Link></li>)}</ul>
        <ul className="space-y-1">
          {socials.length ? socials.map(([l, h]) => <li key={l}><a className="inline-block min-h-9 hover:text-or-clair" href={h} target="_blank" rel="noopener noreferrer">{l}</a></li>)
            : <li className="text-blanc/65">Réseaux sociaux bientôt disponibles.</li>}
        </ul>
      </div>
      <div className="wrap mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-blanc/15 pt-6 text-sm text-blanc/65">
        <p>© {new Date().getFullYear()} MOUVEMENT ESAG-NDE. Tous droits réservés.</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <VisitorCount />
          <Link to="/admin" className="inline-flex min-h-9 items-center hover:text-blanc">Administration</Link>
        </div>
      </div>
    </footer>
  )
}
