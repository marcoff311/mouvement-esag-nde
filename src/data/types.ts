export interface Member { id: string; slug: string; name: string; role: string; level: string; program: string; bio: string; photo_url: string; position: number }
export interface Proposal { id: string; category: string; title: string; description: string; position: number }
export interface Photo { id: string; url: string; caption: string; position: number }
export interface Settings {
  logo_url: string
  intro: string
  history: string; vision: string; mission: string; values: string; commitment: string
  join_url: string
  whatsapp: string; instagram: string; facebook: string; tiktok: string; email: string
}
export interface Content { members: Member[]; proposals: Proposal[]; photos: Photo[]; settings: Settings }
