# Plan d'entraînement T1-2027 — objectif Ardéchoise (La Volcanique)

Application web statique (GitHub Pages) pour :

- **présenter le plan** : 13 semaines, du 4 janvier au 4 avril 2027, avec les cibles en watts calculées à partir de la FTP, puis de la puissance critique (CP / W′) après le test du 13/01 ;
- **faire le renfo du matin** : programme nage & vélo, 5 séances de 30 min par semaine, avec doses et consignes par exercice ;
- **suivre les séances** : statut, durée, watts moyens/NP, FC, cadence, RPE, sensations, commentaire ;
- **suivre le volume 2027** : km et D+ par séance ou par relevé mensuel Strava, comparés aux objectifs (7 500 km, 110 000 m) ;
- **voir les objectifs de chaque séance** : kcal estimées, km, D+ et cumul visé depuis le 1er janvier ;
- **suivre la dépense active** : objectif du jour calculé sur les séances (minimum 800 kcal), moyenne de janvier au-delà de 1 000 kcal ;
- **suivre le poids et les tests FTP et CP**, avec des graphiques (trajectoire vers 85 kg, objectif > 300 W) ;
- **archiver les données** : stockage local, export JSON/CSV et archivage optionnel dans ce dépôt (`data/journal.json`) via un jeton GitHub ;
- **consulter le document du plan** (onglet Document, imprimable ; version Markdown dans [`PLAN.md`](PLAN.md)).

Installable sur iPhone et PC : Partager → « Sur l'écran d'accueil », ou icône d'installation dans Chrome/Edge.

## Fichiers

| Fichier | Rôle |
|---|---|
| `plan.js` | **Source unique du plan** (séances, semaines, blocs) |
| `renfo.js` | Séances de renfo du matin, semaines 1 à 13, lues par `plan.js` |
| `index.html`, `app.js`, `app.css` | Application |
| `build-doc.js` | Génère `PLAN.md` à partir de `plan.js` (`node build-doc.js 288`) |
| `sw.js`, `manifest.webmanifest`, `icon*` | Mode hors ligne et installation |
| `data/` | Archives du journal envoyées depuis l'application |

## Archivage GitHub

1. GitHub → Settings → Developer settings → *Fine-grained tokens* → créer un jeton limité au dépôt `Mon-Plan-T1-2027`, avec la permission **Contents : Read and write**.
2. Dans l'application : **Réglages → Archivage GitHub**, coller le jeton, puis **Archiver sur GitHub**.
3. Sur un autre appareil : même jeton, puis **Restaurer depuis GitHub** (les données sont fusionnées).

Le jeton n'est stocké que dans le navigateur de l'appareil. Il n'est jamais écrit dans le dépôt ni dans les exports.

## PDF du plan

`node build-pdf.js 288` génère `pdf/plan-print.html` dans la mise en page du plan FTP sept.-déc. 2026 (polices Barlow Condensed et IBM Plex, incluses dans `pdf/fonts`). Pour obtenir le PDF : ouvrir ce fichier dans Chrome, puis Imprimer → Enregistrer en PDF (A4, arrière-plans activés). Pour régénérer après un test, remplacer `288` par la nouvelle FTP.
