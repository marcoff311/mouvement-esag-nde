export interface ContactData { name: string; email: string; message: string }
export function validate({ name, email, message }: ContactData): Partial<ContactData> {
  const e: Partial<ContactData> = {}
  if (name.length < 2) e.name = 'Indiquez votre nom.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Saisissez une adresse e-mail valide, par exemple nom@domaine.com.'
  if (message.length < 10) e.message = 'Votre message doit contenir au moins 10 caractères.'
  return e
}
