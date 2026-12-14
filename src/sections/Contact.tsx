import { useRef, useState, type FormEvent } from 'react'
import { safeUrl, useContent, whatsappUrl } from '../lib/content'
import { supabase } from '../lib/supabase'
import { validate, type ContactData } from '../lib/validate'

export function useSocials() {
  const s = useContent().settings
  return [
    ['WhatsApp', whatsappUrl(s.whatsapp)], ['Instagram', safeUrl(s.instagram)], ['Facebook', safeUrl(s.facebook)],
    ['TikTok', safeUrl(s.tiktok)], ['E-mail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email) ? `mailto:${s.email}` : ''],
  ] as const
}

// Web3Forms (gratuit) s'utilise côté navigateur ; la clé est publique par conception.
const web3formsKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined

/** Envoie la notification : Web3Forms dans le navigateur, sinon fonction serveur (Resend/Twilio). */
async function notify(data: ContactData): Promise<boolean> {
  if (web3formsKey) {
    try {
      // Form-urlencoded = requête simple (pas de préflight CORS), acceptée côté navigateur.
      const payload = new URLSearchParams({
        access_key: web3formsKey,
        subject: 'Nouveau message — MOUVEMENT ESAG-NDE',
        from_name: 'Site MOUVEMENT ESAG-NDE',
        name: data.name,
        email: data.email,
        message: data.message,
        botcheck: '',
      })
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
        body: payload.toString(),
      })
      const result = await response.json().catch(() => null) as { success?: boolean } | null
      return response.ok && result?.success === true
    } catch {
      return false
    }
  }

  try {
    const response = await fetch('/api/notify-whatsapp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, site: '' }),
    })
    if (!response.ok) return false
    const result = await response.json().catch(() => null) as { ok?: boolean } | null
    return result?.ok === true
  } catch {
    return false
  }
}

export function Contact() {
  const socials = useSocials()
  const { email, whatsapp } = useContent().settings
  const [errors, setErrors] = useState<Partial<ContactData>>({})
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const waDigits = whatsapp.replace(/\D/g, '')

  /** Ouvre WhatsApp avec le message du formulaire déjà rédigé. */
  function openWhatsApp() {
    if (waDigits.length < 8) return
    const fd = formRef.current ? new FormData(formRef.current) : null
    const name = String(fd?.get('name') ?? '').trim()
    const mail = String(fd?.get('email') ?? '').trim()
    const msg = String(fd?.get('message') ?? '').trim()
    const text = [
      'Bonjour, je contacte le MOUVEMENT ESAG-NDE depuis son site.',
      name && `Nom : ${name}`,
      mail && `E-mail : ${mail}`,
      msg && `\n${msg}`,
    ].filter(Boolean).join('\n')
    window.open(`https://wa.me/${waDigits}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    if (fd.get('site')) return // champ piège anti-robots
    const data: ContactData = { name: String(fd.get('name')).trim(), email: String(fd.get('email')).trim(), message: String(fd.get('message')).trim() }
    const errs = validate(data)
    setErrors(errs); setStatus(null)
    const firstError = Object.keys(errs)[0]
    if (firstError) { (form.elements.namedItem(firstError) as HTMLElement).focus(); return }

    setBusy(true)
    let saved = false
    let notified = false
    try {
      // Notification : Web3Forms côté navigateur ou fonction serveur (Resend/Twilio).
      const notification = notify(data)

      if (supabase) {
        try {
          const { error } = await supabase.from('messages').insert(data)
          saved = !error
          if (error) console.warn('Enregistrement du message impossible :', error.message)
        } catch (error) {
          console.warn('Enregistrement du message impossible :', error)
        }
      }
      notified = await notification
    } finally {
      setBusy(false)
    }

    if (saved || notified) {
      form.reset()
      setStatus({ ok: true, text: 'Message envoyé. Merci, notre équipe vous répondra rapidement.' })
    } else if (!supabase && email) {
      location.href = `mailto:${email}?subject=${encodeURIComponent(`Message de ${data.name}`)}&body=${encodeURIComponent(`${data.message}\n\n${data.name} (${data.email})`)}`
      setStatus({ ok: true, text: 'Votre messagerie va s’ouvrir : envoyez le message pour terminer.' })
    } else setStatus({
      ok: false,
      text: waDigits.length >= 8
        ? "L'envoi automatique a échoué. Utilisez le bouton « Envoyer sur WhatsApp » ci-dessous."
        : "Le message n'a pas pu être envoyé. Vérifiez votre connexion et réessayez.",
    })
  }

  const field = (name: keyof ContactData, label: string, props: object) => (
    <label className="block">
      <span className="mb-1.5 block font-semibold">{label}</span>
      {name === 'message'
        ? <textarea name={name} rows={5} className="champ" aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `e-${name}` : undefined} {...props} />
        : <input name={name} className="champ" aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `e-${name}` : undefined} {...props} />}
      {errors[name] && <span id={`e-${name}`} className="mt-1 block text-sm font-semibold text-red-700">{errors[name]}</span>}
    </label>
  )

  return (
    <section id="contact" tabIndex={-1} className="py-20 lg:py-32">
      <div className="wrap grid gap-12 lg:grid-cols-2">
        <div>
          <h2 className="h2">Contact</h2>
          <p className="mt-4 max-w-md text-lg text-nuit/75">Une question, une idée, l'envie de participer ? Écrivez-nous.</p>
          <ul className="mt-8 divide-y divide-nuit/10 border-y border-nuit/10">
            {socials.map(([label, href]) => (
              <li key={label}>
                {href
                  ? <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="flex min-h-16 items-center justify-between font-display text-2xl font-bold hover:text-bleu">{label}<span className="font-sans text-base text-or-texte">Ouvrir</span></a>
                  : <p className="flex min-h-16 items-center justify-between font-display text-2xl font-bold text-nuit/60">{label}<span className="font-sans text-base font-normal">Bientôt disponible</span></p>}
              </li>
            ))}
          </ul>
        </div>
        <form ref={formRef} onSubmit={submit} noValidate className="space-y-5 rounded-3xl bg-brume p-6 sm:p-10">
          {field('name', 'Nom et prénom', { autoComplete: 'name', maxLength: 100 })}
          {field('email', 'Adresse e-mail', { type: 'email', autoComplete: 'email', maxLength: 200 })}
          {field('message', 'Message', { maxLength: 3000 })}
          <input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
          <button className="btn btn-bleu w-full" disabled={busy}>{busy ? 'Envoi…' : 'Envoyer le message'}</button>
          {waDigits.length >= 8 && (
            <div className="border-t border-nuit/10 pt-5">
              <button type="button" onClick={openWhatsApp} className="btn btn-ligne w-full">Envoyer sur WhatsApp</button>
              <p className="mt-2 text-center text-sm text-nuit/60">WhatsApp s'ouvrira avec votre message pré-rempli ; il vous restera à appuyer sur « Envoyer ».</p>
            </div>
          )}
          <div role="status">{status && <p className={`rounded-xl p-4 font-semibold ${status.ok ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900'}`}>{status.text}</p>}</div>
        </form>
      </div>
    </section>
  )
}
