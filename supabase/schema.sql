-- MOUVEMENT ESAG-NDE : à exécuter une seule fois dans Supabase > SQL Editor.

create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (char_length(name) between 2 and 120),
  role text not null check (char_length(role) between 2 and 160),
  level text not null default '' check (char_length(level) <= 80),
  program text not null default '' check (char_length(program) <= 160),
  bio text not null default '' check (char_length(bio) <= 4000),
  photo_url text not null default '',
  position int not null default 100
);
create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('vie','communication','culture','solidarite','numerique','representation')),
  title text not null check (char_length(title) between 2 and 160),
  description text not null default '' check (char_length(description) <= 2000),
  position int not null default 100
);
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  caption text not null default '' check (char_length(caption) <= 200),
  position int not null default 100
);
create table public.settings (id int primary key check (id = 1), data jsonb not null default '{}');
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 200 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  message text not null check (char_length(message) between 10 and 3000),
  created_at timestamptz not null default now()
);

-- Seuls les comptes inscrits dans "admins" peuvent modifier le site.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- Limite anti-abus : 10 messages par minute au total.
create function public.limit_messages() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.created_at := now();
  if (select count(*) from public.messages where created_at > now() - interval '1 minute') >= 10 then
    raise exception 'Trop de messages, réessayez dans une minute.';
  end if;
  return new;
end $$;
create trigger messages_limit before insert on public.messages for each row execute function public.limit_messages();

alter table public.admins enable row level security;
alter table public.members enable row level security;
alter table public.proposals enable row level security;
alter table public.photos enable row level security;
alter table public.settings enable row level security;
alter table public.messages enable row level security;

do $$ declare t text; begin
  foreach t in array array['members','proposals','photos','settings'] loop
    execute format('create policy "lecture publique" on public.%I for select using (true)', t);
    execute format('create policy "gestion admin" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;
create policy "envoi public" on public.messages for insert to anon, authenticated with check (true);
create policy "lecture admin" on public.messages for select to authenticated using (public.is_admin());
create policy "suppression admin" on public.messages for delete to authenticated using (public.is_admin());

-- Stockage des photographies (lecture publique, écriture réservée aux administrateurs).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg','image/png','image/webp']);
create policy "photos admin lecture" on storage.objects for select to authenticated using (bucket_id = 'photos' and public.is_admin());
create policy "photos admin ajout" on storage.objects for insert to authenticated with check (bucket_id = 'photos' and public.is_admin());
create policy "photos admin modification" on storage.objects for update to authenticated using (bucket_id = 'photos' and public.is_admin());
create policy "photos admin suppression" on storage.objects for delete to authenticated using (bucket_id = 'photos' and public.is_admin());

-- Contenu initial officiel
insert into public.settings (id, data) values (1, $json${
  "intro": "Le MOUVEMENT ESAG-NDE est une organisation estudiantine engagée dans la représentation, l'écoute et l'épanouissement de la communauté estudiantine. Il constitue un cadre de dialogue, de réflexion et d'action visant à donner davantage de place à la voix des étudiants et à encourager leur participation à la vie de leur établissement.",
  "history": "Le MOUVEMENT ESAG-NDE est né d'une volonté commune de contribuer à l'amélioration de la vie estudiantine et de promouvoir une communauté davantage à l'écoute de ses membres. Cette ambition prend forme à travers MAGNA LUX, un projet qui traduit notre volonté de faire émerger des initiatives constructives au service des étudiants.",
  "vision": "Nous aspirons à une communauté estudiantine unie, épanouie et responsable, dans laquelle chaque étudiant se sent écouté, considéré et impliqué. Notre vision est celle d'une ESAG-NDE où le dialogue, la solidarité et la participation collective contribuent durablement à l'amélioration de l'expérience estudiantine.",
  "mission": "Notre mission est de porter les préoccupations estudiantines, de favoriser le dialogue entre les étudiants et les différentes instances de l'établissement, et de contribuer à la recherche de solutions concrètes aux difficultés rencontrées. Nous œuvrons également à renforcer la solidarité, la participation et l'engagement au sein de la communauté.",
  "values": "Notre mouvement repose sur des valeurs fondamentales : l'écoute, la solidarité, la responsabilité, l'intégrité, le dialogue et l'engagement. Ces principes guident chacune de nos initiatives et définissent notre manière d'agir au service de la communauté estudiantine.",
  "commitment": "Nous nous engageons à faire de chaque préoccupation estudiantine une voix à entendre et de chaque proposition constructive une opportunité d'amélioration. À travers MAGNA LUX, nous voulons promouvoir une dynamique fondée sur la proximité, la transparence, l'action collective et la recherche permanente du bien-être estudiantin.",
  "logo_url": "", "join_url": "https://chat.whatsapp.com/JyCOjo8YJ9p5x02ZFrylzz?s=qt&p=i&iam=2", "whatsapp": "+22870310870", "instagram": "", "facebook": "", "tiktok": "", "email": ""
}$json$::jsonb);
insert into public.members (slug, name, role, level, program, position, photo_url, bio) values
  ('seddo-bright', 'SEDDO K. Bright', 'Délégué Général', '3ème année', 'Gestion Commerciale et Marketing', 1, '/membres/seddo-bright.webp',
   'Je suis étudiant en 3ème année, filière Gestion Commerciale et Marketing, et je me présente au poste de Délégué Général. Je souhaite porter la voix des étudiants et veiller à ce que chaque préoccupation soit écoutée et suivie.'),
  ('akakpo-paul-marc', 'AKAKPO Paul-Marc', 'Secrétaire Général', '3ème année', 'Développement d''Applications', 2, '/membres/akakpo-paul-marc.webp',
   'Je suis étudiant en 3ème année, filière Développement d''Applications, et je me présente au poste de Secrétaire Général. Je souhaite assurer une organisation rigoureuse et une communication claire au sein du mouvement.'),
  ('gemegah-herman', 'GEMEGAH Herman', 'Trésorier Général', '2ème année', 'DECOGEF', 3, '/membres/gemegah-herman.webp',
   'Je suis étudiant en 2ème année, filière DECOGEF, et je me présente au poste de Trésorier Général. Je souhaite garantir une gestion transparente et rigoureuse des ressources du mouvement.'),
  ('paniah-laure-blandine', 'PANIAH Laure-Blandine', 'Trésorier Général Adjoint', '1ère année', 'Commerce International - MBS', 4, '/membres/paniah-laure-blandine.webp',
   'Je suis étudiante en 1ère année, filière Commerce International - MBS, et je me présente au poste de Trésorier Général Adjoint. Je souhaite seconder le Trésorier Général et contribuer à la bonne tenue des comptes du mouvement.'),
  ('folly-notsron-romain', 'FOLLY-NOTSRON Romain', 'Responsable Communication', '3ème année', 'Finance Banque-Assurance', 5, '/membres/folly-notsron-romain.webp',
   'Je suis étudiant en 3ème année, filière Finance Banque-Assurance, et je me présente au poste de Responsable Communication. Je souhaite faire circuler l''information de façon claire, régulière et accessible à tous les étudiants.'),
  ('adaglo-modesta', 'ADAGLO Adjovi A. Modesta', 'Responsable Activités Culturelles et Sportives', '2ème année', 'Organisation et Gestion des Ressources Humaines', 6, '/membres/adaglo-modesta.webp',
   'Je suis étudiante en 2ème année, filière Organisation et Gestion des Ressources Humaines, et je me présente au poste de Responsable Activités Culturelles et Sportives. Je souhaite dynamiser la vie du campus à travers des activités culturelles et sportives fédératrices.'),
  ('bob-akitani-mariette', 'BOB AKITANI Mariette', 'Responsable Activités Pastorales', '2ème année', 'Gestion Commerciale et Marketing', 7, '/membres/bob-akitani-mariette.webp',
   'Je suis étudiante en 2ème année, filière Gestion Commerciale et Marketing, et je me présente au poste de Responsable Activités Pastorales. Je souhaite favoriser le bien-être spirituel des étudiants dans un esprit d''écoute et de fraternité.');
insert into public.proposals (id, category, title, description, position) values
  ('eb06a2c1-27bd-509c-a216-b977dbe81abb', 'vie', 'Ateliers de renforcement des compétences', $txt$Organiser des ateliers pratiques de renforcement des compétences portant notamment sur la prise de parole en public, l'entrepreneuriat, la gestion de projets, la rédaction de CV et la préparation aux entretiens d'embauche.$txt$, 1),
  ('cbf71abe-0ec3-5eca-8137-9c0572f7c373', 'vie', 'Amélioration du cadre de vie', $txt$Contribuer à l'amélioration du cadre de vie estudiantin à travers des propositions d'aménagement d'espaces de détente et/ou d'une salle de gym.$txt$, 2),
  ('27916f4e-0549-5d5c-9a33-511a0cb984d2', 'vie', 'Réaménagement des horaires de pause', $txt$Engager des concertations avec l'administration en vue d'étudier les possibilités de réaménagement des horaires de pause, dans l'intérêt du bien-être des étudiants.$txt$, 3),
  ('5512d4a1-b126-5b6b-80fa-3aae347c17f7', 'communication', 'Suivi des préoccupations estudiantines', $txt$Mettre en place un mécanisme accessible de collecte, de traitement et de suivi des préoccupations estudiantines.$txt$, 4),
  ('0d8ace5f-31e5-5321-b1f9-763257381a9e', 'communication', 'Communication régulière et transparente', $txt$Promouvoir une communication régulière et transparente autour des préoccupations exprimées, des démarches entreprises et des avancées obtenues.$txt$, 5),
  ('8dcaaf9d-48b7-5d95-8229-9026e459256c', 'culture', 'Relance des Vendredis à thème', $txt$Relancer les Vendredis à thème afin de renforcer la convivialité et de dynamiser l'animation du campus.$txt$, 6),
  ('7aad0b2c-1151-59e2-bf9e-fd7f6e496e82', 'culture', 'Vendredi Santé', $txt$Instituer un Vendredi Santé autour d'activités sportives collectives ainsi que de sensibilisation, toujours encadrées par des professionnels.$txt$, 7),
  ('b12e2a41-859b-5d96-a573-2fdc321e5a7d', 'culture', 'Activités sportives et culturelles', $txt$Promouvoir et organiser des activités sportives, culturelles, artistiques et intellectuelles favorisant le divertissement, la découverte des talents et la cohésion estudiantine.$txt$, 8),
  ('110857ad-9ad9-5cda-86e5-d3c0e2196997', 'solidarite', 'Tutorat entre anciens et nouveaux', $txt$Mettre en place un système de tutorat entre anciens et nouveaux étudiants afin de faciliter l'intégration et de favoriser le partage d'expériences et de connaissances.$txt$, 9),
  ('a6d8dfe7-d39d-513a-95e4-aea866ad4acd', 'solidarite', 'Inclusion des étudiants étrangers', $txt$Promouvoir l'inclusion et l'intégration des étudiants étrangers à travers des initiatives favorisant leur accueil, leur accompagnement et leur participation à la vie estudiantine.$txt$, 10),
  ('5fc008f6-1a61-531f-8eef-a0ed54abe6f4', 'numerique', 'Banque numérique d''anciens sujets', $txt$Créer une banque numérique d'anciens sujets d'examen, organisée par filière et par matière, afin de faciliter l'accès aux ressources académiques et de renforcer la préparation des étudiants aux évaluations.$txt$, 11),
  ('e670ef51-92a2-5f58-aa70-0c07d65c8bbd', 'numerique', 'Espace numérique d''information', $txt$Développer un espace numérique d'information permettant aux étudiants d'accéder facilement aux annonces, aux événements et aux informations importantes relatives à la vie de l'établissement.$txt$, 12),
  ('750c3cfb-921e-59e4-a4e7-38e2eeba79d1', 'numerique', 'Ateliers IA et outils numériques', $txt$Organiser des ateliers d'initiation à l'intelligence artificielle et aux outils numériques afin de sensibiliser les étudiants à leurs usages et de renforcer leurs compétences digitales.$txt$, 13),
  ('fee5abeb-4f66-55e7-9e32-2af43f83574b', 'representation', 'Dialogue avec le Comité Général et l''administration', $txt$Renforcer le dialogue et la concertation entre les étudiants, le Comité Général et l'administration.$txt$, 14),
  ('b08c4dcf-9774-536b-b561-cb33b00e1a59', 'representation', 'Portage des préoccupations estudiantines', $txt$Porter les préoccupations et les aspirations de la communauté estudiantine auprès des instances compétentes.$txt$, 15),
  ('72dce0f7-e83b-5822-87dd-5de7fe5c5cc3', 'representation', 'Rôle de relais', $txt$Assurer un rôle de relais entre les étudiants et les responsables de l'établissement afin de favoriser la prise en compte de leurs besoins et la recherche de solutions concertées.$txt$, 16);
insert into public.photos (url, caption, position) values ('/galerie/equipe.webp', 'Des membres du mouvement réunis', 1);
