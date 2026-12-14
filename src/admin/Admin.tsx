import type { Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { categories } from '../data/categories'
import { useContent } from '../lib/content'
import type { Settings } from '../data/types'
import { supabase } from '../lib/supabase'
import { removeFile, upload } from './storage'

type Row = Record<string, string | number> & { id?: string }
interface Field { key: string; label: string; type?: 'text' | 'area' | 'number' | 'image' | 'select'; required?: boolean }

const tabs = ['Membres', 'Programme', 'Galerie', 'Liens et textes', 'Messages', 'Mon compte'] as const

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null)
  const [allowed, setAllowed] = useState<boolean | null>(null)
  const [tab, setTab] = useState<(typeof tabs)[number]>('Membres')

  useEffect(() => {
    document.title = 'Administration | MOUVEMENT ESAG-NDE'
    if (!supabase) return
    void supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    setAllowed(null)
    if (session) void supabase!.rpc('is_admin').then(({ data }) => setAllowed(data === true))
  }, [session?.user.id])

  if (!supabase) return <Shell><h2 className="text-2xl font-bold">Administration non configurée</h2><p className="mt-3">Créez un projet Supabase, exécutez <code>supabase/schema.sql</code>, puis renseignez <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code>. La marche à suivre est dans le fichier README.</p></Shell>
  if (!session) return <Shell><Login /></Shell>
  if (allowed === null) return <Shell><p>Vérification des droits…</p></Shell>
  if (!allowed) return <Shell><p>Le compte <strong>{session.user.email}</strong> n'est pas autorisé à gérer le site.</p><button className="btn btn-bleu mt-6" onClick={() => supabase!.auth.signOut()}>Se déconnecter et essayer un autre compte</button></Shell>

  return (
    <Shell action={<button className="btn btn-ligne" onClick={() => supabase!.auth.signOut()}>Se déconnecter</button>}>
      <nav aria-label="Rubriques" className="mb-8 flex flex-wrap gap-2">
        {tabs.map(t => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)} className="min-h-11 cursor-pointer rounded-full border border-nuit/20 px-5 font-semibold aria-pressed:border-bleu aria-pressed:bg-bleu aria-pressed:text-blanc">{t}</button>)}
      </nav>
      {tab === 'Membres' && <Collection key={tab} table="members" title="name" folder="membres" add="Ajouter un membre" empty={{ name: '', role: '', level: '', program: '', bio: '', photo_url: '', position: 8 }}
        fields={[{ key: 'name', label: 'Nom complet', required: true }, { key: 'role', label: 'Fonction', required: true }, { key: 'level', label: "Niveau d'étude" }, { key: 'program', label: 'Filière' }, { key: 'bio', label: 'Présentation personnelle', type: 'area' }, { key: 'position', label: "Ordre d'affichage (1 = mise en avant)", type: 'number' }, { key: 'photo_url', label: 'Photographie officielle', type: 'image' }]} />}
      {tab === 'Programme' && <Collection key={tab} table="proposals" title="title" add="Ajouter une proposition" empty={{ category: 'vie', title: '', description: '', position: 1 }}
        fields={[{ key: 'category', label: 'Catégorie', type: 'select' }, { key: 'title', label: 'Titre', required: true }, { key: 'description', label: 'Description', type: 'area' }, { key: 'position', label: 'Ordre', type: 'number' }]} />}
      {tab === 'Galerie' && <Collection key={tab} table="photos" title="caption" folder="galerie" image="url" add="Ajouter une photo" empty={{ url: '', caption: '', position: 1 }}
        fields={[{ key: 'url', label: 'Photo', type: 'image', required: true }, { key: 'caption', label: 'Légende' }, { key: 'position', label: 'Ordre', type: 'number' }]} />}
      {tab === 'Liens et textes' && <SettingsForm />}
      {tab === 'Messages' && <Messages />}
      {tab === 'Mon compte' && <Account email={session.user.email ?? ''} />}
    </Shell>
  )
}

function Shell({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="min-h-screen bg-brume">
      <header className="border-b-4 border-or bg-blanc"><div className="wrap flex flex-wrap items-center justify-between gap-3 py-4">
        <div><h1 className="text-xl font-bold">Administration ESAG-NDE</h1><Link className="text-sm text-bleu underline" to="/">Voir le site</Link></div>{action}
      </div></header>
      <main className="wrap py-10">{children}</main>
    </div>
  )
}

function Login() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const [caps, setCaps] = useState(false)

  function explain(message: string, email: string, password: string) {
    const m = message.toLowerCase()
    if (m.includes('invalid login credentials')) {
      const details = `Adresse essayée : « ${email} » · mot de passe saisi : ${password.length} caractère${password.length > 1 ? 's' : ''}`
      return `E-mail ou mot de passe incorrect. ${details}. Le mot de passe est maintenant affiché : vérifie-le puis réessaie.`
    }
    if (m.includes('email not confirmed')) return "Cette adresse e-mail n'est pas encore confirmée."
    if (m.includes('too many') || m.includes('rate limit')) return 'Trop de tentatives. Patiente quelques minutes avant de réessayer.'
    return `Connexion impossible : ${message}`
  }

  function checkCaps(e: React.KeyboardEvent) {
    setCaps(e.getModifierState?.('CapsLock') ?? false)
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('')
    const fd = new FormData(e.currentTarget)
    const email = String(fd.get('email')).trim().toLowerCase()
    const password = String(fd.get('password'))
    const { error } = await supabase!.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) {
      // Affiche le mot de passe saisi pour repérer une faute de frappe ou un remplissage automatique.
      setShow(true)
      setError(explain(error.message, email, password))
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4 rounded-3xl bg-blanc p-8">
      <h2 className="text-2xl font-bold">Connexion</h2>
      <label className="block font-semibold">E-mail
        <input className="champ mt-1" name="email" type="email" required defaultValue="akapomarc33@gmail.com" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false}
          onFocus={e => e.currentTarget.select()} />
      </label>
      <label className="block font-semibold">Mot de passe
        <span className="relative mt-1 block">
          <input className="champ pr-24" name="password" type={show ? 'text' : 'password'} required autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false}
            onFocus={e => e.currentTarget.select()} onKeyDown={checkCaps} onKeyUp={checkCaps} />
          <button type="button" aria-pressed={show} onClick={() => setShow(s => !s)} className="absolute inset-y-0 right-2 my-auto h-9 cursor-pointer rounded-full px-3 text-sm font-semibold text-bleu">
            {show ? 'Masquer' : 'Afficher'}
          </button>
        </span>
      </label>
      {caps && <p role="status" className="text-sm font-semibold text-amber-700">⚠️ La touche Verr. Maj. (Caps Lock) semble activée.</p>}
      <button className="btn btn-bleu w-full" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
      <button type="button" onClick={e => { e.currentTarget.form?.reset(); setShow(false); setError(''); setCaps(false) }} className="w-full cursor-pointer text-sm font-semibold text-bleu underline">
        Effacer les champs
      </button>
      <p className="text-sm text-nuit/60">Utilise le compte administrateur du site, pas ton compte Supabase.</p>
      {error && <p role="alert" className="font-semibold text-red-700">{error}</p>}
    </form>
  )
}

function Account({ email }: { email: string }) {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const current = String(fd.get('current'))
    const next = String(fd.get('next'))
    const confirm = String(fd.get('confirm'))
    setMessage(null)
    if (next.length < 10) return setMessage({ ok: false, text: 'Le nouveau mot de passe doit contenir au moins 10 caractères.' })
    if (next !== confirm) return setMessage({ ok: false, text: 'Les deux nouveaux mots de passe ne correspondent pas.' })
    if (next === current) return setMessage({ ok: false, text: "Le nouveau mot de passe doit être différent de l'actuel." })

    setBusy(true)
    // Vérifie d'abord l'ancien mot de passe avant d'autoriser la modification.
    const { error: authError } = await supabase!.auth.signInWithPassword({ email, password: current })
    if (authError) {
      setBusy(false)
      return setMessage({ ok: false, text: 'Mot de passe actuel incorrect.' })
    }
    const { error } = await supabase!.auth.updateUser({ password: next })
    setBusy(false)
    if (error) return setMessage({ ok: false, text: `Modification impossible : ${error.message}` })
    form.reset()
    setMessage({ ok: true, text: 'Mot de passe modifié. Il sera demandé à la prochaine connexion.' })
  }

  return (
    <form onSubmit={submit} className="max-w-xl space-y-4 rounded-3xl bg-blanc p-6">
      <p className="text-nuit/70">Compte connecté : <strong>{email}</strong></p>
      <label className="block font-semibold">Mot de passe actuel
        <input className="champ mt-1" name="current" type="password" required autoComplete="current-password" />
      </label>
      <label className="block font-semibold">Nouveau mot de passe
        <input className="champ mt-1" name="next" type="password" required minLength={10} autoComplete="new-password" />
      </label>
      <label className="block font-semibold">Confirmer le nouveau mot de passe
        <input className="champ mt-1" name="confirm" type="password" required minLength={10} autoComplete="new-password" />
      </label>
      <p className="text-sm text-nuit/60">Au moins 10 caractères. Choisis une phrase facile à retenir et unique.</p>
      <button className="btn btn-bleu" disabled={busy}>{busy ? 'Modification…' : 'Changer le mot de passe'}</button>
      {message && <p role="status" className={`font-semibold ${message.ok ? 'text-bleu' : 'text-red-700'}`}>{message.text}</p>}
    </form>
  )
}

const slugify = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

interface CollectionProps { table: 'members' | 'proposals' | 'photos'; title: string; folder?: string; image?: string; fields: Field[]; empty: Row; add: string }

function Collection({ table, title, folder, image = 'photo_url', fields, empty, add }: CollectionProps) {
  const { reload } = useContent()
  const [rows, setRows] = useState<Row[]>([])
  const [draft, setDraft] = useState<Row | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const { data, error } = await supabase!.from(table).select('*').order('position')
    if (error) setMessage(`Chargement impossible : ${error.message}`); else setRows(data as Row[])
  }, [table])
  useEffect(() => { void load() }, [load])

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!draft) return
    const missing = fields.find(f => f.required && !String(draft[f.key]).trim())
    if (missing) return setMessage(`Champ obligatoire : ${missing.label}.`)
    setBusy(true)
    const row = { ...draft }
    if (table === 'members' && !row.slug) row.slug = `${slugify(String(row.name))}-${Date.now().toString(36).slice(-4)}`
    const { error } = await supabase!.from(table).upsert(row as never)
    setBusy(false)
    if (error) return setMessage(`Enregistrement refusé : ${error.message}`)
    const previous = rows.find(r => r.id === row.id)?.[image]
    if (previous && previous !== row[image]) await removeFile(String(previous))
    setDraft(null); setMessage('Enregistré.'); await load(); await reload()
  }
  async function remove(row: Row) {
    if (!confirm(`Supprimer définitivement « ${row[title] || 'cet élément'} » ?`)) return
    const { error } = await supabase!.from(table).delete().eq('id', row.id!)
    if (error) return setMessage(`Suppression refusée : ${error.message}`)
    if (row[image]) await removeFile(String(row[image]))
    setMessage('Supprimé.'); await load(); await reload()
  }
  async function pick(key: string, file?: File) {
    if (!file) return
    setBusy(true); setMessage('Envoi de l’image…')
    try {
      const url = await upload(file, folder!)
      setDraft(d => d && { ...d, [key]: url }); setMessage('Image prête. Enregistrez pour la publier.')
    } catch (err) { setMessage((err as Error).message) }
    setBusy(false)
  }

  return (
    <div>
      <p role="status" className="mb-4 min-h-6 font-semibold text-bleu">{message}</p>
      {draft ? (
        <form onSubmit={save} className="max-w-2xl space-y-4 rounded-3xl bg-blanc p-6">
          {fields.map(f => (
            <label key={f.key} className="block font-semibold">{f.label}
              {f.type === 'area' ? <textarea rows={5} className="champ mt-1" value={draft[f.key]} onChange={e => setDraft({ ...draft, [f.key]: e.target.value })} />
                : f.type === 'select' ? <select className="champ mt-1" value={draft[f.key]} onChange={e => setDraft({ ...draft, [f.key]: e.target.value })}>{categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
                  : f.type === 'image' ? <span className="mt-1 block">
                    {draft[f.key] && <img src={String(draft[f.key])} alt="Aperçu" className="mb-2 h-40 rounded-xl object-cover" />}
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => pick(f.key, e.target.files?.[0])} />
                  </span>
                    : <input className="champ mt-1" type={f.type ?? 'text'} value={draft[f.key]} onChange={e => setDraft({ ...draft, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })} />}
            </label>
          ))}
          <div className="flex gap-3"><button className="btn btn-bleu" disabled={busy}>Enregistrer</button><button type="button" className="btn btn-ligne" onClick={() => { setDraft(null); setMessage('') }}>Annuler</button></div>
        </form>
      ) : (
        <>
          <button className="btn btn-or" onClick={() => { setDraft({ ...empty }); setMessage('') }}>{add}</button>
          <ul className="mt-6 divide-y divide-nuit/10 rounded-3xl bg-blanc px-5">
            {rows.length === 0 && <li className="py-6">Aucun élément pour le moment.</li>}
            {rows.map(r => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <span className="flex items-center gap-3">{r[image] ? <img src={String(r[image])} alt="" className="size-12 rounded-lg object-cover" /> : null}<span><strong className="block">{r[title] || 'Sans légende'}</strong><span className="text-sm text-nuit/65">{r.role ?? categories.find(c => c.id === r.category)?.label}</span></span></span>
                <span className="flex gap-2"><button className="btn btn-ligne" onClick={() => { setDraft(r); setMessage('') }}>Modifier</button><button className="btn border-2 border-red-700 text-red-700" onClick={() => remove(r)}>Supprimer</button></span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

const settingFields: [keyof Settings, string, ('area' | 'logo')?][] = [
  ['join_url', "Lien d'adhésion (https://…)"], ['whatsapp', 'WhatsApp (numéro avec indicatif, ou lien)'], ['instagram', 'Instagram (lien https://…)'], ['facebook', 'Facebook (lien https://…)'], ['tiktok', 'TikTok (lien https://…)'], ['email', 'Adresse e-mail'],
  ['intro', 'Présentation courte (accueil)', 'area'], ['history', 'Notre histoire', 'area'], ['vision', 'Notre vision', 'area'], ['mission', 'Notre mission', 'area'], ['values', 'Nos valeurs', 'area'], ['commitment', 'Notre engagement', 'area'],
  ['logo_url', 'Logo officiel (PNG, envoyé sans retouche)', 'logo'],
]

function SettingsForm() {
  const { settings, reload } = useContent()
  const [draft, setDraft] = useState(settings)
  const [message, setMessage] = useState('')
  useEffect(() => setDraft(settings), [settings])
  async function save(e: FormEvent) {
    e.preventDefault()
    const { error } = await supabase!.from('settings').upsert({ id: 1, data: draft })
    setMessage(error ? `Enregistrement refusé : ${error.message}` : 'Enregistré.')
    if (!error) await reload()
  }
  return (
    <form onSubmit={save} className="max-w-2xl space-y-4 rounded-3xl bg-blanc p-6">
      {settingFields.map(([key, label, type]) => (
        <label key={key} className="block font-semibold">{label}
          {type === 'area' ? <textarea rows={4} className="champ mt-1" value={draft[key]} onChange={e => setDraft({ ...draft, [key]: e.target.value })} />
            : type === 'logo' ? <span className="mt-1 block">
              {draft.logo_url && <img src={draft.logo_url} alt="Logo actuel" className="mb-2 h-24 object-contain" />}
              <input type="file" accept="image/png,image/webp,image/jpeg" onChange={async e => {
                const file = e.target.files?.[0]; if (!file) return
                try { const url = await upload(file, 'logo', false); setDraft(d => ({ ...d, logo_url: url })); setMessage('Logo prêt. Enregistrez pour le publier.') }
                catch (err) { setMessage((err as Error).message) }
              }} />
            </span>
              : <input className="champ mt-1" value={draft[key]} onChange={e => setDraft({ ...draft, [key]: e.target.value.trim() })} />}
        </label>
      ))}
      <button className="btn btn-bleu">Enregistrer</button>
      <p role="status" className="font-semibold text-bleu">{message}</p>
    </form>
  )
}

function Messages() {
  const [rows, setRows] = useState<{ id: string; name: string; email: string; message: string; created_at: string }[]>([])
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    const { data, error } = await supabase!.from('messages').select('*').order('created_at', { ascending: false }).limit(200)
    if (error) setError(error.message); else setRows(data)
  }, [])
  useEffect(() => { void load() }, [load])
  return (
    <div>
      {error && <p role="alert">{error}</p>}
      {!rows.length && !error && <p>Aucun message reçu.</p>}
      <ul className="space-y-4">{rows.map(r => (
        <li key={r.id} className="rounded-2xl bg-blanc p-5">
          <p className="font-bold">{r.name} <a className="font-normal text-bleu underline" href={`mailto:${r.email}`}>{r.email}</a></p>
          <p className="text-sm text-nuit/60">{new Date(r.created_at).toLocaleString('fr-FR')}</p>
          <p className="mt-2 whitespace-pre-line break-words">{r.message}</p>
          <button className="mt-3 cursor-pointer font-semibold text-red-700 underline" onClick={async () => { if (confirm('Supprimer ce message ?')) { await supabase!.from('messages').delete().eq('id', r.id); await load() } }}>Supprimer</button>
        </li>
      ))}</ul>
    </div>
  )
}
