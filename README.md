# Dashboard privé

Petit dashboard Next.js, séparé du site public. Interface en français.

## Lancer en local

```bash
cp .env.example .env.local
# renseigner DASHBOARD_PASSWORD
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

Les notes, tâches et chiffres manuels sont enregistrés dans `data/store.json` (ignoré par git).

Ne pas committer `.env.local` ni le mot de passe.

## Pages

- `/` — vue du matin et usage des outils
- `/seo` — pages en hausse / en baisse (vide tant que Search Console et Umami manquent). Umami se lit via `UMAMI_SHARE_URL`, ou via la clé API si elle est présente.
- `/notes` — notes texte
- `/todos` — liste courte, sans IA
