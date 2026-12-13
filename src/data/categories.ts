export const categories = [
  { id: 'vie', label: 'Vie estudiantine' },
  { id: 'communication', label: 'Communication et transparence' },
  { id: 'culture', label: 'Activités culturelles et sportives' },
  { id: 'solidarite', label: 'Solidarité et entraide' },
  { id: 'numerique', label: 'Innovation et numérique' },
  { id: 'representation', label: 'Représentation des étudiants' },
] as const
export type CategoryId = (typeof categories)[number]['id']
