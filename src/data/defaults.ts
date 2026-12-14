/**
 * Source unique du contenu par défaut.
 * Quand Supabase est configuré, l'administration remplace ces valeurs.
 * Un champ laissé vide affiche un emplacement « à venir » : rien n'est inventé.
 */
import type { Content, Member, Proposal } from './types'

/** Présentation type, identique pour chaque candidat, complétée par une phrase liée au poste. */
const presentation = (level: string, program: string, role: string, commitment: string, feminine = false) =>
  `Je suis ${feminine ? 'étudiante' : 'étudiant'} en ${level}, filière ${program}, et je me présente au poste de ${role}. ${commitment}`

const m = (position: number, slug: string, name: string, role: string, level: string, program: string, commitment: string, feminine = false): Member =>
  ({ id: slug, slug, position, name, role, level, program, bio: presentation(level, program, role, commitment, feminine), photo_url: `/membres/${slug}.webp` })

const p = (position: number, category: Proposal['category'], id: string, title: string, description: string): Proposal =>
  ({ id, category, title, description, position })

export const defaults: Content = {
  members: [
    m(1, 'seddo-bright', 'SEDDO K. Bright', 'Délégué Général', '3ème année', 'Gestion Commerciale et Marketing',
      "Je souhaite porter la voix des étudiants et veiller à ce que chaque préoccupation soit écoutée et suivie."),
    m(2, 'akakpo-paul-marc', 'AKAKPO Paul-Marc', 'Secrétaire Général', '3ème année', "Développement d'Applications",
      "Je souhaite assurer une organisation rigoureuse et une communication claire au sein du mouvement."),
    m(3, 'gemegah-herman', 'GEMEGAH Herman', 'Trésorier Général', '2ème année', 'DECOGEF',
      "Je souhaite garantir une gestion transparente et rigoureuse des ressources du mouvement."),
    m(4, 'paniah-laure-blandine', 'PANIAH Laure-Blandine', 'Trésorier Général Adjoint', '1ère année', 'Commerce International - MBS',
      "Je souhaite seconder le Trésorier Général et contribuer à la bonne tenue des comptes du mouvement.", true),
    m(5, 'folly-notsron-romain', 'FOLLY-NOTSRON Romain', 'Responsable Communication', '3ème année', 'Finance Banque-Assurance',
      "Je souhaite faire circuler l'information de façon claire, régulière et accessible à tous les étudiants."),
    m(6, 'adaglo-modesta', 'ADAGLO Adjovi A. Modesta', 'Responsable Activités Culturelles et Sportives', '2ème année', 'Organisation et Gestion des Ressources Humaines',
      "Je souhaite dynamiser la vie du campus à travers des activités culturelles et sportives fédératrices.", true),
    m(7, 'bob-akitani-mariette', 'BOB AKITANI Mariette', 'Responsable Activités Pastorales', '2ème année', 'Gestion Commerciale et Marketing',
      "Je souhaite favoriser le bien-être spirituel des étudiants dans un esprit d'écoute et de fraternité.", true),
  ],
  proposals: [
    p(1, 'vie', 'vie-ateliers', 'Ateliers de renforcement des compétences',
      "Organiser des ateliers pratiques de renforcement des compétences portant notamment sur la prise de parole en public, l'entrepreneuriat, la gestion de projets, la rédaction de CV et la préparation aux entretiens d'embauche."),
    p(2, 'vie', 'vie-cadre-de-vie', 'Amélioration du cadre de vie',
      "Contribuer à l'amélioration du cadre de vie estudiantin à travers des propositions d'aménagement d'espaces de détente et/ou d'une salle de gym."),
    p(3, 'vie', 'vie-horaires', 'Réaménagement des horaires de pause',
      "Engager des concertations avec l'administration en vue d'étudier les possibilités de réaménagement des horaires de pause, dans l'intérêt du bien-être des étudiants."),
    p(4, 'communication', 'communication-suivi', 'Suivi des préoccupations estudiantines',
      'Mettre en place un mécanisme accessible de collecte, de traitement et de suivi des préoccupations estudiantines.'),
    p(5, 'communication', 'communication-transparence', 'Communication régulière et transparente',
      'Promouvoir une communication régulière et transparente autour des préoccupations exprimées, des démarches entreprises et des avancées obtenues.'),
    p(6, 'culture', 'culture-vendredis', 'Relance des Vendredis à thème',
      "Relancer les Vendredis à thème afin de renforcer la convivialité et de dynamiser l'animation du campus."),
    p(7, 'culture', 'culture-vendredi-sante', 'Vendredi Santé',
      "Instituer un Vendredi Santé autour d'activités sportives collectives ainsi que de sensibilisation, toujours encadrées par des professionnels."),
    p(8, 'culture', 'culture-activites', 'Activités sportives et culturelles',
      'Promouvoir et organiser des activités sportives, culturelles, artistiques et intellectuelles favorisant le divertissement, la découverte des talents et la cohésion estudiantine.'),
    p(9, 'solidarite', 'solidarite-tutorat', 'Tutorat entre anciens et nouveaux',
      "Mettre en place un système de tutorat entre anciens et nouveaux étudiants afin de faciliter l'intégration et de favoriser le partage d'expériences et de connaissances."),
    p(10, 'solidarite', 'solidarite-internationaux', 'Inclusion des étudiants étrangers',
      "Promouvoir l'inclusion et l'intégration des étudiants étrangers à travers des initiatives favorisant leur accueil, leur accompagnement et leur participation à la vie estudiantine."),
    p(11, 'numerique', 'numerique-sujets', "Banque numérique d'anciens sujets",
      "Créer une banque numérique d'anciens sujets d'examen, organisée par filière et par matière, afin de faciliter l'accès aux ressources académiques et de renforcer la préparation des étudiants aux évaluations."),
    p(12, 'numerique', 'numerique-information', "Espace numérique d'information",
      "Développer un espace numérique d'information permettant aux étudiants d'accéder facilement aux annonces, aux événements et aux informations importantes relatives à la vie de l'établissement."),
    p(13, 'numerique', 'numerique-ia', 'Ateliers IA et outils numériques',
      "Organiser des ateliers d'initiation à l'intelligence artificielle et aux outils numériques afin de sensibiliser les étudiants à leurs usages et de renforcer leurs compétences digitales."),
    p(14, 'representation', 'representation-dialogue', 'Dialogue avec le Comité Général et l\'administration',
      "Renforcer le dialogue et la concertation entre les étudiants, le Comité Général et l'administration."),
    p(15, 'representation', 'representation-preoccupations', 'Portage des préoccupations estudiantines',
      'Porter les préoccupations et les aspirations de la communauté estudiantine auprès des instances compétentes.'),
    p(16, 'representation', 'representation-relais', 'Rôle de relais',
      "Assurer un rôle de relais entre les étudiants et les responsables de l'établissement afin de favoriser la prise en compte de leurs besoins et la recherche de solutions concertées."),
  ],
  photos: [{ id: 'equipe', url: '/galerie/equipe.webp', caption: 'Des membres du mouvement réunis', position: 1 }],
  settings: {
    logo_url: '', // ex : '/logo.png' (fichier placé dans le dossier public)
    intro: "Le MOUVEMENT ESAG-NDE est une organisation estudiantine engagée dans la représentation, l'écoute et l'épanouissement de la communauté estudiantine. Il constitue un cadre de dialogue, de réflexion et d'action visant à donner davantage de place à la voix des étudiants et à encourager leur participation à la vie de leur établissement.",
    history: "Le MOUVEMENT ESAG-NDE est né d'une volonté commune de contribuer à l'amélioration de la vie estudiantine et de promouvoir une communauté davantage à l'écoute de ses membres. Cette ambition prend forme à travers MAGNA LUX, un projet qui traduit notre volonté de faire émerger des initiatives constructives au service des étudiants.",
    vision: "Nous aspirons à une communauté estudiantine unie, épanouie et responsable, dans laquelle chaque étudiant se sent écouté, considéré et impliqué. Notre vision est celle d'une ESAG-NDE où le dialogue, la solidarité et la participation collective contribuent durablement à l'amélioration de l'expérience estudiantine.",
    mission: "Notre mission est de porter les préoccupations estudiantines, de favoriser le dialogue entre les étudiants et les différentes instances de l'établissement, et de contribuer à la recherche de solutions concrètes aux difficultés rencontrées. Nous œuvrons également à renforcer la solidarité, la participation et l'engagement au sein de la communauté.",
    values: "Notre mouvement repose sur des valeurs fondamentales : l'écoute, la solidarité, la responsabilité, l'intégrité, le dialogue et l'engagement. Ces principes guident chacune de nos initiatives et définissent notre manière d'agir au service de la communauté estudiantine.",
    commitment: "Nous nous engageons à faire de chaque préoccupation estudiantine une voix à entendre et de chaque proposition constructive une opportunité d'amélioration. À travers MAGNA LUX, nous voulons promouvoir une dynamique fondée sur la proximité, la transparence, l'action collective et la recherche permanente du bien-être estudiantin.",
    join_url: 'https://chat.whatsapp.com/JyCOjo8YJ9p5x02ZFrylzz?s=qt&p=i&iam=2', whatsapp: '+22870310870', instagram: '', facebook: '', tiktok: '', email: '',
  },
}
