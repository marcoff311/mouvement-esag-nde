import logoComplet from '../assets/logo.png'
import logoSymbole from '../assets/logo-symbole.png'
import { useContent } from '../lib/content'

/** Logo officiel : proportions et couleurs d'origine. "symbole" = le flambeau seul, pour les petits formats. */
export function Logo({ className = 'h-11', symbol = false }: { className?: string; symbol?: boolean }) {
  const { logo_url } = useContent().settings
  return <img src={logo_url || (symbol ? logoSymbole : logoComplet)} alt="Logo du MOUVEMENT ESAG-NDE" className={`${className} w-auto max-w-none object-contain`} />
}
