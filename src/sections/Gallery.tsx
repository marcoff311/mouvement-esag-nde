export function Gallery() {
  return (
    <section id="galerie" tabIndex={-1} className="bg-brume py-20 lg:py-32">
      <div className="wrap">
        <h2 className="h2">Galerie</h2>
        <p className="mt-4 max-w-xl text-lg text-nuit/75">La vie du mouvement en images.</p>
        <div className="relative mt-12 overflow-hidden rounded-[2rem] rounded-tr-[10rem] bg-blanc p-10 text-center sm:p-16 lg:p-24">
          <svg viewBox="0 0 200 200" aria-hidden="true" className="pointer-events-none absolute -right-6 -bottom-10 w-64 opacity-30">
            {[90, 70, 50].map(r => <path key={r} d={`M${100 - r} 200V110a${r} ${r} 0 0 1 ${2 * r} 0v90`} fill="none" stroke="#A7862E" />)}
          </svg>
          <div className="relative mx-auto max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-or-clair px-4 py-1.5 text-sm font-bold uppercase tracking-wide text-nuit">
              <span aria-hidden="true">✦</span> Coming soon
            </p>
            <h3 className="mt-6 text-3xl font-extrabold text-bleu sm:text-4xl">Les photos arrivent bientôt</h3>
            <p className="mt-4 text-lg leading-relaxed text-nuit/75">Revenez très vite pour découvrir la vie de l'équipe, les activités et les moments forts du MOUVEMENT ESAG-NDE.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
