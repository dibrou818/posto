# En attente : favicons et manifest (audit realfavicongenerator, goposto.com)

**Statut : appliqué le 2 décembre 2026** avec le logo final (v10, maison penchée à 7°, dégradé rouge).
Tout est généré par `brand/logo-final/build_app_icons.py`. L'ancien logo est sauvegardé dans `brand/ancien-logo/`.
Reste à faire : relancer l'audit realfavicongenerator une fois déployé.

Ci-dessous, la note d'origine.

## Résultat de l'audit

| Point | État | Correctif (Next.js 16, App Router) |
|---|---|---|
| Pas de favicon SVG | ❌ erreur | Ajouter `src/app/icon.svg` (Next ajoute `<link rel="icon" type="image/svg+xml" sizes="any">`) |
| Pas de PNG 96×96 | ❌ erreur | Remplacer `src/app/icon.png` par un PNG 96×96 (ou `icon1.png` en plus ; les fichiers numérotés sont triés par ordre lexical) |
| Pas de web app manifest | ❌ erreur | Créer `src/app/manifest.ts` (voir plus bas) |
| Pas de titre d'app iOS | ⚠️ avertissement | Ajouter `appleWebApp: { title: "Posto" }` dans `metadata` de `src/app/layout.tsx` |
| ICO 16/32/48 | ✅ OK | Régénérer avec le nouveau logo |
| apple-icon 180×180 | ✅ OK | Régénérer avec le nouveau logo (fond plein, pas de transparence : iOS met du noir sinon) |

## Fichiers à produire depuis le logo choisi

- `src/app/icon.svg` : le logo seul. Option : `@media (prefers-color-scheme: dark)` dans le SVG pour le mode sombre.
- `src/app/icon.png` : 96×96.
- `src/app/apple-icon.png` : 180×180, fond rouge plein.
- `src/app/favicon.ico` : 16, 32 et 48 dans un seul fichier.
- `public/icons/icon-192.png` et `public/icons/icon-512.png` pour le manifest.
- `public/icons/icon-maskable-512.png` : le logo tient dans le cercle central (80 % du carré), avec un fond plein jusqu'aux bords.

## manifest.ts (brouillon)

```ts
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Posto",
    short_name: "Posto",
    description: "…", // reprendre SITE_DESCRIPTION de layout.tsx
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#…", // couleur du logo final
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
```

## Avant de coder

- Lire `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/app-icons.md` et `manifest.md`, ainsi que `04-functions/generate-metadata.md` (section appleWebApp).
- Après déploiement, relancer l'audit sur realfavicongenerator.net/checker pour goposto.com.
