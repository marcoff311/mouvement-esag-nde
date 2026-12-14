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

Une fois connecté, l'onglet **Mon compte** permet de changer le mot de passe (l'ancien mot de passe est demandé).

Ne jamais mettre la clé `service_role` dans le site.

## Mettre en ligne (Vercel ou Netlify)
Commande de construction : `npm run build`. Dossier publié : `dist`.
Ajouter les variables utiles de `.env.example` dans les réglages de l'hébergeur (`VITE_SITE_URL` = adresse finale du site, pour l'aperçu sur les réseaux sociaux).

## Recevoir les messages du formulaire par e-mail (recommandé)
Le formulaire appelle la fonction serveur `api/notify-whatsapp.ts`, qui envoie une notification au responsable du site. Les clés restent côté serveur (jamais dans le navigateur). Aucune configuration n'est nécessaire pour que le formulaire fonctionne : sans clé, il garde l'enregistrement Supabase et le bouton « Envoyer sur WhatsApp ».

### Option A — Web3Forms (sans compte, 250 messages/mois)
Web3Forms est appelé **depuis le navigateur** (son offre gratuite n'autorise pas les appels serveur). La clé est donc publique par conception ; elle peut être limitée à ton domaine dans les réglages Web3Forms.
1. Ouvrir [web3forms.com](https://web3forms.com/), saisir l'adresse e-mail qui doit recevoir les notifications, puis cliquer sur **Create Access Key**.
2. Récupérer la clé reçue par e-mail.
3. Sur Vercel : *Settings > Environment Variables*, ajouter `VITE_WEB3FORMS_ACCESS_KEY` = la clé (environnements **Production** et **Preview**).
4. Redéployer le site (la clé est intégrée au build).

### Option B — Resend (compte gratuit, 3 000 messages/mois) — appel serveur
1. Créer un compte sur [resend.com](https://resend.com/) avec l'adresse qui doit recevoir les notifications.
2. *API Keys → Create API Key*, puis copier la clé (`re_…`).
3. Sur Vercel, ajouter :
   - `RESEND_API_KEY` = la clé
   - `MAIL_TO` = l'adresse destinataire (plusieurs adresses séparées par des virgules)
   - `MAIL_FROM` (facultatif) = `MOUVEMENT ESAG-NDE <onboarding@resend.dev>` ; sans domaine vérifié, Resend n'envoie que vers l'adresse du compte.
4. Redéployer le site.

Priorité : Web3Forms si `VITE_WEB3FORMS_ACCESS_KEY` est présent (navigateur), sinon Resend côté serveur si `RESEND_API_KEY` + `MAIL_TO` sont présents, sinon Twilio.

## Alternative : recevoir les messages sur WhatsApp (Twilio)
La fonction serveur peut aussi envoyer une notification WhatsApp via Twilio (utilisée seulement si aucun fournisseur e-mail n'est configuré).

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

Pour tester la fonction en local : `npx vercel dev` (le serveur Vite seul n'exécute pas le dossier `api/`). Sur Netlify, transposer la fonction dans `netlify/functions/` et adapter l'appel dans `Contact.tsx`.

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
- Le formulaire enregistre les messages dans Supabase (visibles dans Administration > Messages) et peut envoyer une notification par e-mail (Web3Forms ou Resend, voir la section dédiée), ou sur WhatsApp via Twilio. Un bouton « Envoyer sur WhatsApp » sert de secours.
- Les aperçus de partage et le référencement sont définis dans `index.html`.
