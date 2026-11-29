# COVO — architecture performance & fluidité (MAJ-60)

## 1. Animation après identification — `covo_boost.js` (COVO Pro)
- Déclenchée uniquement quand l'écran de chargement (`#login-splash`) s'affiche **après** la saisie du code (la fenêtre de connexion est fermée).
- SVG inline : anneau bleu → disque blanc → « C » orange → mot « covo » lettre par lettre (1,3 s au total).
- Uniquement `stroke-dashoffset`, `transform`, `opacity` (pas de mise en page) ; easing `cubic-bezier(.65,0,.35,1)` pour le tracé, `cubic-bezier(.22,1,.36,1)` pour les entrées.
- Une « comète » (SVG séparé, rotation CSS composée sur GPU) tourne sur l'anneau de progression tant que le chargement n'est pas fini.
- `prefers-reduced-motion` → logo affiché directement, sans animation. Rejouée une seule fois par ouverture.

## 2. Chargement & préchargement
| Ressource | Stratégie |
|---|---|
| Modules `js/`, `css/`, `img/` à empreinte (COVO Pro, Appro) | cache d'abord (immuables) |
| Page de chaque appli (COVO Pro, Appro **et désormais chaque satellite**) | réseau d'abord avec délai de 2,5 s → si le réseau est lent, la copie en cache s'affiche et la version fraîche est rangée pour la prochaine ouverture |
| Applis satellites | `sw.js` réel par appli (`patch_satsw.py`) ; avant, l'enregistrement en `blob:` était refusé par le navigateur → aucun cache |
| Préchargement | après connexion, au repos (`requestIdleCallback`) : installation du cache des satellites **réellement utilisées** (≥ 2 jours sur 30, max 4) ; par défaut Caisse (+ Gestion pour un admin) |
| Connexion Google Drive | la sauvegarde n'est téléchargée que si `id + modifiedTime` diffère de la dernière restauration (`covo_last_restored_sig`) et que les données locales existent |
| Écran de chargement | pauses d'affichage entre étapes ramenées à 35 % |

## 3. Mise à jour conditionnelle des articles
- **Drive** : comparaison de l'empreinte du fichier (id + date de modification) avant tout téléchargement.
- **Caisse Pro** : empreinte par article (`id:stock:prix:favori:nom:image:rayon:unité`). Seuls les articles modifiés sont redessinés. Si seul le panier change, seules les pastilles « ×N » bougent.
- **COVO Pro** : empreinte globale de la grille. Pas de re-dessin si rien n'a changé ; les statistiques ne sont calculées qu'à l'ouverture de leur onglet.

## 4. Cache adaptatif (pas de cookies)
- COVO n'utilise **aucun cookie** : les données restent dans le navigateur (`localStorage`), les jetons Google en mémoire/session.
- Les service workers ne mettent **jamais** en cache Google Drive, Firebase ni les CDN (filtre « même origine » + pages uniquement pour les satellites).
- Adaptation à l'usage : rien n'est préchargé pour un visiteur non connecté, en mode « économie de données », en 2G ou sur un appareil ≤ 1 Go de mémoire.
- Ménage automatique : le cache d'une appli inutilisée depuis 45 jours est supprimé.
- Usage mesuré localement (`covo_usage` : jours d'utilisation par appli, 30 derniers jours, aucune donnée personnelle).

## 5. Fluidité
- Changement d'onglet en fondu 160 ms (`opacity` + `transform`).
- Retour visuel immédiat à l'appui des boutons (`scale(.97)` en 80 ms), sans toucher aux boutons qui utilisent déjà `transform`.
- `content-visibility:auto` sur les fiches produits (COVO Pro, Caisse Pro) : les fiches hors écran ne sont ni mises en page ni peintes.

## Fichiers / intégration
`covo_boost.js`, `covo_usage.js`, `patch_satsw.py` (sw.js des satellites), `patch_perf4.py` (téléchargement Drive conditionnel), `split_app.py` (délai réseau du SW), `cx_ui.js` (mise à jour par article).
