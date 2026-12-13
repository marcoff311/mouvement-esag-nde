/**
 * Fonction serveur Vercel : envoie un message WhatsApp via Twilio.
 * Les secrets restent côté serveur (jamais exposés au navigateur) :
 *   TWILIO_ACCOUNT_SID    : identifiant du compte Twilio
 *   TWILIO_AUTH_TOKEN     : jeton d'authentification Twilio
 *   TWILIO_WHATSAPP_FROM  : expéditeur sandbox/business, ex. whatsapp:+14155238886
 *   WHATSAPP_TO           : destinataire, ex. whatsapp:+22870310870
 *                           (valeur par défaut : +22870310870)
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

const LIMIT = { name: 100, email: 200, message: 3000 }
const DEFAULT_TO = 'whatsapp:+22870310870'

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

  const sid = process.env.TWILIO_ACCOUNT_SID
  const token = process.env.TWILIO_AUTH_TOKEN
  const from = process.env.TWILIO_WHATSAPP_FROM
  const to = process.env.WHATSAPP_TO || DEFAULT_TO
  if (!sid || !token || !from) return res.status(503).json({ ok: false, error: 'Notification WhatsApp non configurée.' })

  const forwarded = req.headers?.['x-forwarded-for']
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() || 'inconnue'
  if (!allowed(ip)) return res.status(429).json({ ok: false, error: 'Trop de messages. Réessayez plus tard.' })

  const excerpt = message.length > 1400 ? `${message.slice(0, 1400)}…` : message
  const text = [
    'Nouveau message — MOUVEMENT ESAG-NDE',
    '',
    `Nom : ${name}`,
    `E-mail : ${email}`,
    '',
    excerpt,
  ].join('\n')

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
      return res.status(502).json({ ok: false, error: "La notification WhatsApp a échoué." })
    }
    return res.status(200).json({ ok: true })
  } catch (error) {
    console.error('Envoi WhatsApp impossible', error)
    return res.status(502).json({ ok: false, error: "La notification WhatsApp a échoué." })
  }
}
