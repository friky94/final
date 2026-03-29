# 🏛️ Calendrier Administratif IA

> Calendrier intelligent pour les agents de la fonction publique française.
> Dates DGFIP 2026 · Paies · Fériés · CAF · CPAM · Concours · Retraite

[![GitHub Pages](https://img.shields.io/badge/Demo-Live-blue?style=flat-square&logo=github)](https://friky94.github.io/calendrier-admin/)
[![License](https://img.shields.io/badge/Licence-MIT-green?style=flat-square)]()
[![PWA](https://img.shields.io/badge/PWA-Installable-blueviolet?style=flat-square)]()

---

## Fonctionnalités

- 📅 **Calendrier interactif** — Vue mensuelle avec navigation fluide
- 🏛️ **Dates DGFIP 2026** — Toutes les échéances fiscales pré-remplies
- 💰 **Jours de paie** — Dates de virement automatiques (dernier jeudi)
- 🎌 **Jours fériés** — Calcul automatique incluant Pâques, Ascension, Pentecôte
- 👨‍👩‍👧‍👦 **Échéances CAF** — Versements et déclarations trimestrielles
- 🏥 **CPAM** — Renouvellement carte vitale, vaccination, mutuelle
- 🧓 **Retraite CNRACL** — Dates de versement des pensions
- 📈 **Concours & mutations** — Inscriptions, résultats, prises de poste
- 📝 **Notes avec priorités** — Faible / Normale / Urgente + drag & drop
- 🔔 **Alarmes** — Ponctuelles, hebdomadaires ou mensuelles
- 🎙️ **Saisie vocale** — Dictez vos notes à la voix
- 📱 **PWA installable** — Fonctionne comme une app native sur mobile
- 📡 **Mode hors-ligne** — Accessible sans connexion Internet
- 🌙 **Mode sombre** — Thème nuit avec persistance
- 🔗 **Liens rapides** — Accès direct à ENSAP, TIPI, impots.gouv.fr, MGEN...

## Démo

👉 **[Voir la démo en ligne](https://friky94.github.io/calendrier-admin/)**

## Installation

### Option 1 — GitHub Pages (recommandé)

1. Fork ce repository
2. Aller dans Settings → Pages
3. Source : `main` branch, dossier `/ (root)`
4. Votre calendrier est en ligne !

### Option 2 — Local

```bash
git clone https://github.com/friky94/calendrier-admin.git
cd calendrier-admin
# Ouvrir index.html dans un navigateur
# OU utiliser un serveur local :
python3 -m http.server 8000
```

## Structure du projet

```
calendrier-admin/
├── index.html          # Application principale (calendrier)
├── landing.html        # Page d'accueil marketing
├── manifest.json       # Configuration PWA
├── sw.js               # Service Worker (hors-ligne + notifications)
├── offline.html        # Page affichée sans connexion
├── onboarding.js       # Tutoriel première visite (3 étapes)
├── data-metier.js      # 80+ échéances (CAF, CPAM, retraite, concours)
├── og-image.png        # Image de partage réseaux sociaux
├── sitemap.xml         # Plan du site pour Google
├── robots.txt          # Instructions moteurs de recherche
├── supabase-auth.js    # (Bonus) Authentification cloud
├── schema.sql          # (Bonus) Base de données Supabase
├── icons/              # Icônes PWA (toutes tailles)
│   ├── icon-16.png
│   ├── icon-32.png
│   ├── icon-72.png
│   ├── icon-96.png
│   ├── icon-128.png
│   ├── icon-144.png
│   ├── icon-152.png
│   ├── icon-192.png
│   ├── icon-384.png
│   └── icon-512.png
└── README.md
```

## Technologies

- **HTML5 / CSS3 / JavaScript** — Vanilla, aucun framework
- **PWA** — Service Worker, manifest.json, notifications push
- **SEO** — Meta tags, Open Graph, JSON-LD, sitemap
- **Stockage** — localStorage (migration Supabase prête)
- **Police** — Marianne (police officielle de l'État français)

## Données intégrées (2026)

| Catégorie | Nombre | Source |
|-----------|--------|--------|
| Dates DGFIP | 18 | CGT Finances Publiques |
| Jours de paie | 12 | Calcul auto (dernier jeudi) |
| Jours fériés | 11 | Calcul auto (avec Pâques) |
| Versements CAF | 15 | Calendrier CAF officiel |
| CPAM / Santé | 4 | CPAM |
| Retraite CNRACL | 12 | CNRACL |
| Concours / Mutations | 10 | Calendrier FP |
| **Total** | **82** | |

## Cible

- 🏛️ Agents de la fonction publique d'État
- 🏘️ Agents de la fonction publique territoriale
- 🏥 Agents de la fonction publique hospitalière
- 📚 Enseignants et personnels de l'Éducation nationale

## Évolutions prévues

- [ ] Backend Supabase (comptes + sync multi-appareils)
- [ ] Assistant IA conversationnel
- [ ] Alertes SMS / email
- [ ] Export PDF / ICS
- [ ] Offre B2B collectivités

## Licence

MIT — Libre d'utilisation, modification et distribution.

---

<p align="center">
  🏛️ <strong>République Française</strong> — Calendrier Administratif IA<br>
  <em>Cet outil n'est pas un site officiel du gouvernement.</em>
</p>
