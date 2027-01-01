# Cbour

Le site de la maison de famille : une To-Do partagée, la maison en 3D avec les
travaux placés dessus, et le journal des travaux. Tout est derrière un code
familial.

## Lancer le site en local

Il faut Node 22 ou plus récent et pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Remplis `FAMILY_CODE` et `SESSION_SECRET` dans `.env.local`. Laisse
`DATABASE_URL` vide : une base Postgres embarquée est créée dans `.data/`, avec
les travaux de départ. Supprimer `.data/` remet la base à zéro.

## Mettre en ligne sur Vercel

1. Dans le projet Vercel, onglet **Storage**, crée une base **Neon** et
   relie-la au projet. Vercel ajoute `DATABASE_URL` tout seul.
2. Dans **Settings > Environment Variables**, ajoute `FAMILY_CODE` et
   `SESSION_SECRET` (`openssl rand -base64 32`).
3. Déploie.

La base est créée ou mise à jour à chaque déploiement (`vercel-build`). S'il
manque une variable, le déploiement de production s'arrête et la version en
ligne reste en place.

Si les déploiements de prévisualisation utilisent la même base que la
production, ils la mettent à jour aussi. Neon peut créer une branche de base par
prévisualisation pour éviter cela.

## Comment c'est rangé

| Dossier | Contenu |
| --- | --- |
| `app/(site)` | Les pages : accueil, maison, tâches, journal |
| `app/entrer`, `app/qui` | Le code familial, puis le choix du prénom |
| `proxy.ts` | Bloque toutes les pages et tous les fichiers sans le code |
| `lib/actions` | Tout ce qui modifie les données |
| `lib/db`, `drizzle` | Le schéma de la base et ses migrations |
| `components/house-scene.tsx` | La maison en 3D |

Après une modification de `lib/db/schema.ts`, lance `pnpm db:generate`.

## Bon à savoir

- Changer `FAMILY_CODE` déconnecte tout le monde.
- Les photos du journal sont réduites dans le navigateur avant l'envoi, ce qui
  retire aussi leur position GPS. Elles sont stockées dans la base.
- `public/maison.glb` vient de Sweet Home 3D. L'unité est le mètre et le centre
  de la maison est à l'origine. Les repères des tâches utilisent ces
  coordonnées.
