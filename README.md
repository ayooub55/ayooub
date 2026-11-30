# 🦷 FMDC 1A — Espace de révision

> **Organisation du site**
> - **`index.html`** — le **cours complet de biochimie structurale** (page autonome de type « manuel ») :
>   13 chapitres, 108 QCM corrigés, 108 flashcards, examen blanc chronométré, recherche et mode sombre.
>   Généré par `tools/build_biochimie.py` à partir de `assets/biochimie.css`.
> - **`documents.html`** — les 24 documents du module (Pr. Khlil & Pr. Naamane), accès direct aux
>   sections du plan.
> - **`portail.html`** — le portail complet des 8 modules du S1.
> - **`biochimie.html`** — redirection vers l'accueil (ancienne URL).



Portail de révision **statique** (HTML/CSS/JS, sans build ni dépendance) qui rassemble et organise
tout le contenu du Drive de la **1ʳᵉ année de Médecine dentaire — FMDC Casablanca, promotion 2024-2025** :
cours, TD, TP, résumés, tutorats, vidéos, annales et QCM — rangés par module puis par professeur.

> Source des documents : [Drive de la promo](https://drive.google.com/drive/folders/1iDWJDPYVdb6iZuLTJ_ZOTdI2MgvFUra3).
> Le portail ne copie aucun fichier : il les **référence** (chaque lien ouvre le document sur Google Drive).

---

## ✨ Fonctionnalités

| | |
|---|---|
| 📚 **8 modules / 281 documents** | Anatomie & Physiologie, Biologie, Biophysique & Sciences des matériaux, Chimie & Biochimie, IMD, Langue, MTU, Links |
| 📖 **Cours expliqués** | Pages de révision commentées, section par section, à partir du support de cours officiel ([Biochimie structurale — Pr. Khlil](cours/biochimie-structurale.html)) + [plan complet du module](cours/biochimie-structurale-plan.html) |
| 👩‍🏫 **Vue par professeur** | Chaque module se déplie en rubriques (Pr. X → Cours / TD / Résumés / Vidéos…) |
| 🔍 **Recherche globale** | Accents ignorés, insensible à la casse — cherche dans les noms de fichiers **et** le chemin (module › professeur). Raccourci : `/` |
| 💡 **Notes d'examen** | Les conseils donnés par chaque professeur (chapitres insistés, parties retirées, format d'épreuve) transformés en fiches filtrables |
| ✅ **Suivi de révision** | Cochez « révisé » sur chaque document → barres de progression par module et progression globale |
| ⭐ **Favoris** | Étoilez les documents essentiels pour les retrouver dans « Mes favoris » |
| 🎓 **Maquette du S1** | Les 7 modules du semestre 1 + liste des modules capitalisés (le portail ne traite que le S1) |
| 🔗 **Liens utiles** | Chaîne YouTube `1A_FMDC`, playlists Physiologie / Biochimie, diagrammes, liens conseillés |
| 🌗 **Thème clair/sombre**, responsive mobile, navigation par URL (`#/m/anatomie`) | |

Tout l'état (progression, favoris, thème) est stocké **localement dans le navigateur** (`localStorage`) —
aucun serveur, aucun compte, aucune donnée envoyée.

## 🗂 Structure du dépôt

```
index.html                 page unique
assets/style.css           thème et mise en page
assets/app.js              application (routage, recherche, progression)
cours/                     pages « cours expliqués » (HTML autonomes, hors application)
data/00-base.js            métadonnées du portail
data/10-modules-a.js       modules 1 → 3
data/20-modules-b.js       modules 4 → 8
data/30-extra.js           notes d'examen, liens utiles, modules de formation
.nojekyll                  désactive Jekyll sur GitHub Pages
.github/workflows/         déploiement automatique sur GitHub Pages
```

## 🚀 Lancer en local

Aucune installation. Un simple serveur statique suffit (l'ouverture directe du fichier `index.html`
fonctionne aussi) :

```bash
python3 -m http.server 8000      # puis http://localhost:8000
```

## 🌐 Déployer sur GitHub Pages

1. Fusionner cette branche dans `main`.
2. Dans **Settings → Pages**, choisir **Source : GitHub Actions**.
3. Le workflow `.github/workflows/pages.yml` publie le site à chaque push sur `main`
   (URL : `https://<utilisateur>.github.io/ayooub/`).

## ✏️ Mettre à jour le contenu

Tout est piloté par les fichiers `data/*.js` — aucune connaissance du reste du code n'est nécessaire.

**Ajouter un fichier** dans une section existante :

```js
['Nom du fichier.pdf', 'IDENTIFIANT_DRIVE']   // l'identifiant est la partie de l'URL après /d/
```

**Ajouter une section / un professeur** : copier le schéma d'une entrée existante
(`{ nom, folder, sections: [ … ] }`), `folder` = identifiant du dossier Drive (« Ouvrir dans Drive »).

**Ajouter des conseils d'examen** : compléter `window.DRIVE.notes` dans `data/30-extra.js`
(`matiere`, `format`, puis des entrées `{ prof, tags, texte }`).

Les identifiants de dossiers et de fichiers sont visibles dans l'URL Drive :
`drive.google.com/drive/folders/`**`<ID>`** ou `drive.google.com/file/d/`**`<ID>`**`/view`.

## 📖 Cours expliqués

Le dossier `cours/` contient des pages de révision autonomes : chaque page reprend le **plan officiel**
d'un support de cours et l'explique section par section (ce qu'il faut comprendre, ce qu'il faut retenir,
les pièges de QCM), avec un lien direct vers le PDF d'origine.

Ces pages sont du HTML/CSS/JS **autonome** — un seul fichier, aucune dépendance, aucun build — et ne passent
pas par l'application du portail ; elles y sont simplement liées depuis la barre latérale (« Cours expliqués »).

| Page | Cours | Source |
|---|---|---|
| [`cours/biochimie-structurale-plan.html`](cours/biochimie-structurale-plan.html) | **Biochimie structurale — le plan complet du module** · les 5 chapitres du programme officiel (Pr. Khlil : acides aminés & protéines, enzymes & coenzymes · Pr. Naamane : glucides, lipides, sphingolipides), objectifs et sections chapitre par chapitre, chiffres et formules à retenir, 10 pathologies citées, les 25 fichiers du dossier Drive, plan de révision en 12 séances avec suivi de progression, stratégie d'examen | Support Khlil 71 p. + chap. 3 et 4 de Pr. Naamane |
| [`cours/biochimie-structurale-naamane-93-diapos.pdf`](cours/biochimie-structurale-naamane-93-diapos.pdf) | **Support de cours de Pr. A. Naamane, diaporama complet (93 diapositives)** · glucides (diapos 1-62) puis lipides et sphingophospholipides (63-93) — la version longue, qui contient la filiation de Keller et Kiliani, les épimères, les arguments de Tollens et les 6 cétoses, absents du résumé de 8 pages | Fichier fourni par la promo |
| [`cours/plan-biochimie-structurale.pdf`](cours/plan-biochimie-structurale.pdf) | **Le plan du module, version imprimable (2 pages A4)** · page 1 : carte du programme (intro + 5 chapitres), répartition de travail, 6 pièges classiques · page 2 : plan de révision en 12 séances avec cases à cocher, chiffres et formules, 10 pathologies, les 3 derniers jours, auto-test de 10 questions | Support Khlil + chap. 3, 4 et 5 de Pr. Naamane |
| [`telechargements.html`](telechargements.html) | **La page « Téléchargements »** · tous les fichiers produits (cours HTML hors ligne, PDF 69 p., fiche expliquée HTML/PDF, plan du module, diaporama, pages du site) avec un bouton **Télécharger** et un bouton **Ouvrir** par fichier, un bouton « tout télécharger », un tableau « que choisir ? » et une impression de la liste | page statique autonome |
| [`cours/biochimie-structurale-cours-hors-ligne.html`](cours/biochimie-structurale-cours-hors-ligne.html) | **Tout le cours en une seule page HTML autonome (1,7 Mo)** · mêmes 13 chapitres, mêmes QCM interactifs, mêmes flashcards, même mode sombre — **images incluses dans le fichier** (base64), donc il s'ouvre hors ligne, sans serveur ni dossier voisin. À envoyer par WhatsApp/Telegram ou à garder sur le téléphone | généré par `tools/build_offline.py` |
| [`cours/biochimie-fiche-expliquee-hors-ligne.html`](cours/biochimie-fiche-expliquee-hors-ligne.html) | **La fiche manuscrite expliquée, page HTML autonome (1 Mo)** · les 6 scans + transcription + traduction, images incluses | généré par `tools/build_offline.py` |
| [`cours/biochimie-structurale-cours.pdf`](cours/biochimie-structurale-cours.pdf) | **Tout le cours en PDF, hors ligne** · 69 pages A4, sommaire avec numéros de page, les 13 chapitres, les tableaux, les encadrés, les schémas du diaporama, les 108 QCM avec la bonne réponse en gras et l'explication, les 108 flashcards et les liens Drive | généré par `tools/build_cours_pdf.py` depuis le contenu de la page |
| [`cours/biochimie-fiche-expliquee.pdf`](cours/biochimie-fiche-expliquee.pdf) | **La fiche manuscrite expliquée, version PDF** · 15 pages A4 : les 6 scans, la transcription, la traduction, les tableaux et les pièges | généré par `tools/build_cours_pdf.py` |
| [`cours/biochimie-fiche-expliquee.html`](cours/biochimie-fiche-expliquee.html) | **La fiche manuscrite (6 pages) expliquée page par page** · pour chaque page : le scan zoomable, la **transcription** du manuscrit, la **traduction en français simple**, les tableaux de synthèse et les pièges — chapitre I (acides aminés, dérivés, propriétés physiques, électrophorèse, réactions, liaison peptidique, 4 structures, dénaturation) et chapitre II (hémoglobine : HbA1/A2/F, Bohr, CO, 2,3-DPG, drépanocytose) | Fiche manuscrite « Biochimie Structurale I », 6 pages |
| [`cours/biochimie-structurale.html`](cours/biochimie-structurale.html) | Biochimie structurale — Pr. Naima Khlil · Chap. 1 : acides aminés, ionisation et pHi, liaison peptidique, structures des protéines, hémoglobine (effet Bohr, 2,3-DPG) · Chap. 2 : enzymes, Michaelis-Menten et Lineweaver-Burk, inhibitions, allostérie, vitamines et coenzymes — + tableau des chiffres à retenir et auto-évaluation de 10 QCM corrigés | Support de cours 2024-25, 71 p. |

**Nouveaux fichiers livrés** → les ajouter aussi dans `telechargements.html` (une ligne `.item` par fichier).

**Régénérer les fichiers hors ligne** : `python3 tools/build_biochimie.py` (page du site), puis
`python3 tools/build_offline.py` (versions autonomes) et `python3 tools/build_cours_pdf.py` (PDF).

**Ajouter une page** : copier `cours/biochimie-structurale.html`, remplacer le contenu, puis ajouter une entrée
dans le bloc « Cours expliqués » de la barre latérale d'`index.html` et dans le tableau ci-dessus.

> Les passages cités entre guillemets sont repris du support de l'enseignante ; le reste est une explication
> rédigée pour la révision. Les diaporamas de plus de 25 Mo n'ont pas pu être lus automatiquement : se référer
> au support écrit pour le contenu intégral.

## 🤝 Contribution

Les modules des semestres suivants (S2 → S12) peuvent être ajoutés de la même façon :
créer un fichier `data/40-semestre-2.js` sur le modèle des fichiers existants, puis l'inclure dans
`index.html` avant `assets/app.js`.

## ⚠️ Rappels

- Les documents appartiennent à leurs auteurs (enseignants de la FMDC) et sont référencés tels quels ;
  ce dépôt n'est qu'un index d'organisation.
- Les « Notes d'examen » sont les notes partagées par la promotion : à confronter toujours aux
  annonces officielles de la faculté.
- Vérifiez que le partage du Drive reste ouvert à la promo, sinon les liens cesseront de fonctionner.
