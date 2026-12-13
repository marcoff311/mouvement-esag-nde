import type { Member } from '../data/types'

export const initials = (name: string) => name.split(/[\s-]+/).filter(w => w.length > 2).slice(0, 2).map(w => w[0]).join('').toUpperCase()

/** Photo officielle, ou emplacement élégant avec initiales tant qu'elle n'est pas fournie. */
export function Portrait({ member, className = '', eager = false }: { member: Member; className?: string; eager?: boolean }) {
  return (
    <div className={`relative overflow-hidden [container-type:inline-size] ${className}`}>
      {member.photo_url ? (
        <img src={member.photo_url} alt={`Portrait de ${member.name}`} loading={eager ? 'eager' : 'lazy'} className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
      ) : (
        <div role="img" aria-label={`Photo de ${member.name} à venir`} className="grid h-full w-full place-items-center bg-[linear-gradient(160deg,#e6eef8,#f4f7fb_55%,#f3ead0)]">
          <svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {[46, 38, 30].map((r, i) => <path key={r} d={`M${50 - r} 130V62a${r} ${r} 0 0 1 ${2 * r} 0v68`} fill="none" stroke={i === 1 ? '#A7862E' : '#035DAB'} strokeOpacity={i === 1 ? .5 : .18} strokeWidth=".5" />)}
          </svg>
          <span className="relative font-display text-[26cqw] font-bold text-bleu transition-transform duration-500 group-hover:scale-110">{initials(member.name)}</span>
        </div>
      )}
    </div>
  )
}
