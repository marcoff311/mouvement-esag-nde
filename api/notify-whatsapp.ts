/**
 * Fonction serveur Vercel : envoie une notification au responsable du site.
 * Les secrets restent côté serveur (jamais exposés au navigateur).
 *
 * Fournisseurs pris en charge, par ordre de priorité :
 *  1. Resend (e-mail)    : RESEND_API_KEY + MAIL_TO (+ MAIL_FROM facultatif)
 *  2. Web3Forms (e-mail) : WEB3FORMS_ACCESS_KEY (l'adresse liée à la clé reçoit le message)
 *  3. Twilio (WhatsApp)  : TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + TWILIO_WHATSAPP_FROM
 *                          (+ WHATSAPP_TO facultatif)
 */

type Body = { name?: unknown; email?: unknown; message?: unknown; site?: unknown }

type Req = {
  method?: string
  body?: unknown
  headers?: Record<string, string | string[] | undefined>
}
type Res = {
  status: (code: number) => Res
  json: (body: unknown) => void
  setHeader?: (name: string, value: string) => void
}

type SendResult = 'sent' | 'none' | 'failed'

const LIMIT = { name: 100, email: 200, message: 3000 }
const DEFAULT_TO = 'whatsapp:+22870310870'
const SUBJECT = 'Nouveau message — MOUVEMENT ESAG-NDE'

// Anti-spam basique : au plus 5 messages par adresse IP toutes les 10 minutes.
const hits = new Map<string, number[]>()
const WINDOW = 10 * 60 * 1000

function allowed(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter(t => now - t < WINDOW)
  if (recent.length >= 5) return false
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 500) for (const [key, times] of hits) if (!times.some(t => now - t < WINDOW)) hits.delete(key)
  return true
}

const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const whatsappAddress = (v: string) => (v.startsWith('whatsapp:') ? v : `whatsapp:${v}`)
const escapeHtml = (v: string) => v.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] ?? c))

async function sendEmail(text: string, html: string, replyTo: string, name: string): Promise<SendResult> {
  const resendKey = process.env.RESEND_API_KEY
  const recipients = (process.env.MAIL_TO ?? '').split(',').map(v => v.trim()).filter(Boolean)

  if (resendKey && recipients.length) {
    const from = process.env.MAIL_FROM || 'MOUVEMENT ESAG-NDE <onboarding@resend.dev>'
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: recipients, subject: SUBJECT, text, html, reply_to: replyTo }),
      })
      const result = await response.json().catch(() => null) as { id?: string; message?: string } | null
      if (!response.ok || !result?.id) {
        console.error('Resend a refusé le message', response.status, result?.message ?? '')
        return 'failed'
      }
      return 'sent'
    } catch (error) {
      console.error('Envoi e-mail (Resend) impossible', error)
      return 'failed'
    }
  }

  const web3formsKey = process.env.WEB3FORMS_ACCESS_KEY
  if (web3formsKey) {
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject: SUBJECT,
          from_name: 'Site MOUVEMENT ESAG-NDE',
          name,
          email: replyTo,
          message: text,
          botcheck: '',
        }),
      })
      const result = await response.json().catch(() => null) as { success?: boolean; message?: string } | null
      if (!response.ok || result?.success !== true) {
        console.error('Web3Forms a refusé le message', response.status, result?.message ?? '')
        return 'failed'
      }
      return 'sent'
    } catch (error) {
      console.error('Envoi e-mail (Web3Forms) impossible', error)
      return 'failed'
    }
  }

  return 'none'
}

async function sendTwilio(text: string): Promise<SendResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID
  const token = process.env.TWILIO_AUTH_TOKEN
  const from = process.env.TWILIO_WHATSAPP_FROM
  const to = process.env.WHATSAPP_TO || DEFAULT_TO
  if (!sid || !token || !from) return 'none'

  const params = new URLSearchParams({ From: whatsappAddress(from), To: whatsappAddress(to), Body: text })
  const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    })
    const result = await response.json().catch(() => null) as { sid?: string; message?: string } | null
    if (!response.ok || !result?.sid) {
      console.error('Twilio a refusé le message', response.status, result?.message ?? '')
      return 'failed'
    }
    return 'sent'
  } catch (error) {
    console.error('Envoi WhatsApp impossible', error)
    return 'failed'
  }
}

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'Méthode non autorisée.' })
  }

  let body: Body
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body ?? {}) as Body
  } catch {
    return res.status(400).json({ ok: false, error: 'Requête invalide.' })
  }

  if (clean(body.site)) return res.status(200).json({ ok: true }) // piège anti-robots : on ignore

  const name = clean(body.name)
  const email = clean(body.email)
  const message = clean(body.message)

  if (name.length < 2 || name.length > LIMIT.name) return res.status(400).json({ ok: false, error: 'Nom invalide.' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > LIMIT.email) return res.status(400).json({ ok: false, error: 'E-mail invalide.' })
  if (message.length < 10 || message.length > LIMIT.message) return res.status(400).json({ ok: false, error: 'Message invalide.' })

  const forwarded = req.headers?.['x-forwarded-for']
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() || 'inconnue'
  if (!allowed(ip)) return res.status(429).json({ ok: false, error: 'Trop de messages. Réessayez plus tard.' })

  const excerpt = message.length > 2000 ? `${message.slice(0, 2000)}…` : message
  const text = [
    SUBJECT,
    '',
    `Nom : ${name}`,
    `E-mail : ${email}`,
    '',
    excerpt,
  ].join('\n')
  const html = `<h2>${SUBJECT}</h2><p><strong>Nom :</strong> ${escapeHtml(name)}<br><strong>E-mail :</strong> ${escapeHtml(email)}</p><p>${escapeHtml(excerpt).replace(/\n/g, '<br>')}</p>`

  const emailed = await sendEmail(text, html, email, name)
  if (emailed === 'sent') return res.status(200).json({ ok: true })
  if (emailed === 'failed') return res.status(502).json({ ok: false, error: "La notification a échoué." })

  const texted = await sendTwilio(text)
  if (texted === 'sent') return res.status(200).json({ ok: true })
  if (texted === 'failed') return res.status(502).json({ ok: false, error: "La notification a échoué." })

  return res.status(503).json({ ok: false, error: 'Notification non configurée.' })
}
