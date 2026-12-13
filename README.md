# MOUVEMENT ESAG-NDE

Site de campagne : React, TypeScript, Vite, Tailwind CSS, Framer Motion, GSAP, Lenis, Three.js (React Three Fiber), Supabase.

## Lancer le site sur un ordinateur
Installer Node.js (version 22 ou plus récente), puis dans ce dossier :

    npm install
    npm run dev

Le site fonctionne sans Supabase, avec le contenu de `src/data/defaults.ts`.

## Activer l'administration et le formulaire (Supabase)
1. Créer un projet sur supabase.com.
2. **SQL Editor** : coller tout `supabase/schema.sql` et exécuter (une seule fois).
3. **Authentication > Sign In / Providers** : désactiver « Allow new users to sign up ».
4. **Authentication > Users > Add user** : créer le compte du responsable, puis copier son identifiant (UID).
5. **SQL Editor** : `insert into public.admins (user_id) values ('UID-COPIÉ');`
6. Copier `.env.example` en `.env` et remplir `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
7. Relancer le site, puis ouvrir `/admin`.

Ne jamais mettre la clé `service_role` dans le site.

## Mettre en ligne (Vercel ou Netlify)
Commande de construction : `npm run build`. Dossier publié : `dist`.
Ajouter les trois variables de `.env.example` dans les réglages de l'hébergeur (`VITE_SITE_URL` = adresse finale du site, pour l'aperçu sur les réseaux sociaux).

## Recevoir les messages du formulaire sur WhatsApp (Twilio)
Le formulaire appelle la fonction serveur `api/notify-whatsapp.ts`, qui envoie une notification WhatsApp à un numéro fixe via Twilio. Les identifiants restent côté serveur (jamais dans le navigateur).

1. Créer un compte sur [twilio.com](https://www.twilio.com/) (essai gratuit).
2. Console Twilio → *Messaging → Try it out → Send a WhatsApp message* : noter le **numéro sandbox** (ex. `+1 415 523 8886`) et le **code `join …`** affiché.
3. Depuis le WhatsApp du numéro destinataire (`+228 70 31 08 70`), envoyer le message `join <code>` au numéro sandbox pour autoriser les messages.
4. Sur Vercel : *Settings > Environment Variables*, ajouter :
   - `TWILIO_ACCOUNT_SID` (Account SID du compte Twilio)
   - `TWILIO_AUTH_TOKEN` (Auth Token)
   - `TWILIO_WHATSAPP_FROM` = `whatsapp:+14155238886` (numéro sandbox)
   - `WHATSAPP_TO` = `whatsapp:+22870310870` (facultatif, c'est déjà la valeur par défaut)
5. Redéployer le site.

**Limite du sandbox** : l'autorisation `join …` expire au bout d'environ 72 h ; il faut la renouveler régulièrement. Pour un usage durable, passer à un numéro WhatsApp Business Twilio (ou à l'API officielle Meta).

Sans ces variables, le formulaire continue de fonctionner comme avant (enregistrement Supabase et/ou e-mail + bouton « Envoyer sur WhatsApp »). Pour tester la fonction en local : `npx vercel dev` (le serveur Vite seul n'exécute pas le dossier `api/`). Sur Netlify, transposer la fonction dans `netlify/functions/` et adapter l'appel dans `Contact.tsx`.

## Ajouter les contenus
| Contenu | Avec Supabase | Sans Supabase |
|---|---|---|
| Photos des candidats (les 7 sont intégrées, `public/membres/`) | Administration > Membres | fichier dans `public/`, puis `photo_url: '/nom.jpg'` dans `defaults.ts` |
| Logo officiel (déjà intégré) | Administration > Liens et textes pour le remplacer | `src/assets/logo.png` et `logo-symbole.png` |
| Programme, galerie, textes, liens | Administration | `src/data/defaults.ts` |


## Bon à savoir
- La 3D ne s'affiche que sur grand écran avec au moins 4 cœurs de processeur ; elle est coupée si le système demande moins d'animations.
- Le pied de page affiche un compteur de visites (service public Abacus, sans cookie). Une visite est comptée par session de navigation ; si le service est injoignable, le compteur reste masqué.
- Le bouton « JE REJOINS LE MOUVEMENT » ouvre le groupe WhatsApp du mouvement (lien modifiable dans Administration > Liens et textes, champ « Lien d'adhésion »).
- Le formulaire enregistre les messages dans Supabase (visibles dans Administration > Messages) et peut aussi envoyer une notification WhatsApp via Twilio (voir la section dédiée), avec un bouton « Envoyer sur WhatsApp » en secours.
- Les aperçus de partage et le référencement sont définis dans `index.html`.
