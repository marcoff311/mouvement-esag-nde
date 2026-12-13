import { useState } from 'react'
import { Link } from 'react-router-dom'
import { safeUrl, useContent, whatsappUrl } from '../lib/content'

const pillars = ["L'unité", 'La solidarité', 'Le leadership', 'La participation', "L'engagement étudiant", "L'esprit d'équipe"]

export function Join() {
  const { settings } = useContent()
  const join = safeUrl(settings.join_url)
  const wa = whatsappUrl(settings.whatsapp)
  const [note, setNote] = useState('')
  return (
    <section id="rejoindre" tabIndex={-1} className="degrade-anime relative overflow-hidden py-24 text-blanc lg:py-36">
      <svg viewBox="0 0 800 800" aria-hidden="true" className="pointer-events-none absolute -top-20 -right-40 h-[130%] opacity-25">
        {[380, 320, 260, 200, 140].map(r => <path key={r} d={`M${400 - r} 800V420a${r} ${r} 0 0 1 ${2 * r} 0v380`} fill="none" stroke="#D5B45C" strokeWidth="1.5" />)}
      </svg>
      <div className="wrap relative">
        <p className="text-xl font-semibold text-or-clair">Pourquoi nous rejoindre ?</p>
        <h2 className="mt-4 max-w-4xl text-[clamp(2.2rem,6.5vw,5rem)] font-extrabold leading-[1.02] tracking-tight">L'AVENIR DE NOTRE ÉCOLE SE CONSTRUIT ENSEMBLE.</h2>
        <ul className="mt-12 flex max-w-3xl flex-wrap gap-3">
          {pillars.map(p => <li key={p} className="rounded-full border border-or-clair/70 px-5 py-2.5 text-lg font-semibold">{p}</li>)}
        </ul>
        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          {join
            ? <a className="btn btn-or text-base" href={join} target="_blank" rel="noopener noreferrer">JE REJOINS LE MOUVEMENT</a>
            : <button className="btn btn-or text-base" onClick={() => setNote("Le formulaire d'adhésion sera bientôt ouvert. Écrivez-nous en attendant.")}>JE REJOINS LE MOUVEMENT</button>}
          {wa
            ? <a className="btn border-2 border-blanc" href={wa} target="_blank" rel="noopener noreferrer">Écrire sur WhatsApp</a>
            : <button className="btn border-2 border-blanc" onClick={() => setNote('Le numéro WhatsApp sera communiqué prochainement.')}>Écrire sur WhatsApp</button>}
        </div>
        <div role="status" className="mt-4 min-h-6">
          {note && <p>{note} <Link to="/contact" className="font-bold underline">Aller au contact</Link></p>}
        </div>
      </div>
    </section>
  )
}
