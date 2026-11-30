# Audit des champs de saisie — COVO Pro Suite (MAJ-70)

Objectif : proposer, au focus d’un champ, le choix **🔢 Pavé numérique** ou **⌨️ Clavier**, de façon homogène sur toutes les applications.

## 1. Méthode

- Analyse automatique du HTML de chaque application (champs écrits dans la page) **et** du JavaScript (champs générés dynamiquement : modales, listes, fiches, `innerHTML`, `createElement`).
- Chaque champ est classé selon son type, son `inputmode`, son identifiant, son libellé et son texte d’aide (ex. « Montant reçu » → décimal, « Quantité » → entier, « Code-barres » → code).
- Contrôle en conditions réelles (navigateur automatisé, ordinateur et téléphone tactile simulé).

## 2. Inventaire par application

| Application | Champs HTML | Champs générés JS | Décimal | Entier | Code | PIN | Recherche | Texte | Texte long | Non concernés* |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| COVO Pro | 319 | 197 | 55 | 56 | 41 | 12 | 27 | 68 | 44 | 213 |
| Caisse Pro | 17 | 46 | 6 | 5 | 8 | 1 | 4 | 8 | 3 | 28 |
| Gestion Pro | 103 | 69 | 15 | 18 | 12 | 2 | 10 | 27 | 6 | 82 |
| Approvisionnement Pro | 46 | 35 | 15 | 11 | 4 | 0 | 4 | 14 | 6 | 27 |
| Finances & Paiements | 22 | 13 | 3 | 6 | 0 | 0 | 2 | 5 | 5 | 14 |
| Historique Pro | 10 | 8 | 0 | 0 | 0 | 0 | 3 | 2 | 2 | 11 |
| Clôtures Pro | 21 | 10 | 4 | 6 | 0 | 0 | 2 | 4 | 3 | 12 |
| Fidélité Pro | 23 | 18 | 2 | 6 | 3 | 2 | 2 | 8 | 6 | 12 |
| Admin Pro | 54 | 22 | 2 | 2 | 1 | 7 | 4 | 14 | 3 | 43 |
| Visites Pro | 2 | 11 | 0 | 0 | 0 | 3 | 3 | 1 | 1 | 5 |
| Projets Pro | 21 | 36 | 8 | 2 | 0 | 5 | 3 | 16 | 4 | 19 |
| Réception Pro | 0 | 16 | 5 | 1 | 3 | 0 | 0 | 4 | 0 | 3 |

\* Non concernés : cases à cocher, boutons radio, listes déroulantes, dates/heures, couleurs, curseurs, fichiers, champs cachés, champs en lecture seule, e-mail et URL (clavier système spécialisé déjà adapté).

## 3. Classement global

| Nature | Nombre | Traitement |
|---|---:|---|
| texte | 171 | Barre de choix sur écran tactile uniquement |
| ignoré (checkbox) | 144 | Non concerné (aucune barre, comportement inchangé) |
| numérique décimal | 115 | Barre de choix sur **tous les appareils** ; pavé avec virgule (`,` → point décimal) |
| numérique entier | 113 | Barre de choix sur tous les appareils ; pavé avec `00` et `−` |
| liste déroulante (select) | 112 | Non concerné (aucune barre, comportement inchangé) |
| texte long | 83 | Clavier classique seul (notes, commentaires, adresses) — pas de pavé |
| code / identifiant | 72 | Barre de choix (codes-barres, n° de carte, téléphone) ; touche ↵ = validation comme une douchette |
| recherche | 64 | Barre de choix sur **écran tactile** uniquement (sur ordinateur le clavier reste direct) |
| ignoré (date) | 62 | Non concerné (aucune barre, comportement inchangé) |
| ignoré (radio) | 53 | Non concerné (aucune barre, comportement inchangé) |
| code / PIN | 32 | Barre de choix ; l’écran du pavé masque les chiffres (•••) |
| ignoré (hidden) | 23 | Non concerné (aucune barre, comportement inchangé) |
| ignoré (range) | 20 | Non concerné (aucune barre, comportement inchangé) |
| texte (email) | 11 | Non concerné (aucune barre, comportement inchangé) |
| ignoré (file) | 11 | Non concerné (aucune barre, comportement inchangé) |
| lecture seule | 8 | Non concerné (aucune barre, comportement inchangé) |
| ignoré (time) | 7 | Non concerné (aucune barre, comportement inchangé) |
| texte (url) | 7 | Non concerné (aucune barre, comportement inchangé) |
| ignoré (color) | 5 | Non concerné (aucune barre, comportement inchangé) |
| ignoré (datetime-local) | 4 | Non concerné (aucune barre, comportement inchangé) |
| zone éditable | 1 | Non concerné (aucune barre, comportement inchangé) |
| ignoré (month) | 1 | Non concerné (aucune barre, comportement inchangé) |

## 4. Cas particuliers relevés

- **Champs générés par JavaScript** (≈ 480 : modales de vente, poids au kg, fiches produits, retours, inventaire…) : le module ne s’accroche pas champ par champ mais **écoute le focus au niveau de la page** (délégation). Tout champ créé plus tard est donc pris en charge automatiquement, sans modification du code existant.
- **Réception Pro** : 100 % de ses champs sont générés en JS → couverts par la délégation.
- **Champs cachés / lecture seule / désactivés** : ignorés (aucune barre).
- **Champs `type=number`** : le navigateur refuse une valeur intermédiaire comme « 10. » ; le pavé travaille sur une mémoire tampon et n’écrit que des valeurs valides.
- **Champs de scan** (Caisse Pro, recherche « ou scanner un code-barres ») : la douchette et le clavier physique restent prioritaires ; la touche ↵ du pavé envoie exactement le même « Entrée » qu’une douchette.
- **Modales** (panier, poids, rupture de stock…) : Échap ferme **seulement le pavé**, la modale reste ouverte.
- **Pages plus larges que l’écran sur téléphone** : le pavé est ancré sur la zone réellement visible (corrigé pendant les tests).
- **Panneau de l’assistant vocal** et champs marqués `data-nokbd` : exclus.

## 5. Fonctionnement livré

- Au focus d’un champ concerné : petite barre **🔢 Pavé · ⌨️ Clavier · 📌 Retenir · ⚙️**, qui disparaît seule (6 s) ou dès qu’on tape au clavier.
- **Pavé** : 7 8 9 ⌫ / 4 5 6 C / 1 2 3 ↵ / virgule ou 00, 0, OK — écran de contrôle, bouton « ⌨️ Clavier » pour basculer, ✕ pour fermer. Sur téléphone, il s’ancre en bas de l’écran et le clavier du système ne s’ouvre pas.
- **Retenir** : le choix est mémorisé **par type de champ** (montants, quantités, codes, PIN, recherches, textes) ; ensuite le bon mode s’ouvre directement.
- **⚙️ Réglages** : Automatique (chiffres partout, textes sur tactile) · Seulement les champs de chiffres · Seulement sur écran tactile · Jamais · Oublier mes choix.
- Fermeture propre : OK, ✕, Échap, clic/toucher à l’extérieur, passage à un autre champ.

## 6. Non-régression vérifiée

| Contrôle | Résultat |
|---|---|
| COVO Pro : saisie montant reçu au pavé (10,5) + monnaie à rendre recalculée en direct | ✅ |
| Effacement ⌫, OK, Échap (modale panier conservée), clic extérieur | ✅ |
| Choix retenu → pavé direct | ✅ |
| Clavier physique / douchette pendant que le pavé est ouvert | ✅ synchronisé |
| Recherche sur ordinateur : aucune barre parasite | ✅ |
| Validation de vente inchangée | ✅ |
| Caisse Pro sur téléphone : code-barres au pavé + ↵ → article ajouté | ✅ |
| Caisse Pro : poids au kilo (0,75 kg) au pavé + ↵ | ✅ |
| Suites existantes : sécurité des ventes, ruptures de stock, retours clients, assistant vocal | ✅ |
| 12 applications chargées sans erreur JavaScript | ✅ |

Les événements `input`, `change`, `keyup` et la touche Entrée sont émis comme au clavier : les calculs, contrôles et validations existants fonctionnent sans modification.
