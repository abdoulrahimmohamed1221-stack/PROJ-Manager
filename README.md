<div align="center">

# ⭐ PROJ-Manager

### Application web de gestion de projets informatiques

*Chaque échéance, sous contrôle.*

![Licence MIT](https://img.shields.io/badge/licence-MIT-blue)
![HTML5](https://img.shields.io/badge/HTML5-CSS3-E34F26)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F7DF1E)
![Firebase](https://img.shields.io/badge/Firebase-Hosting%20%2B%20Firestore-FFCA28)
![Tests](https://img.shields.io/badge/tests-881%20réussis-22C55E)
![Langues](https://img.shields.io/badge/langues-FR%20%C2%B7%20EN%20%C2%B7%20AR-8B5CF6)

**Université de Djibouti · Licence 3 Informatique · Module de gestion de projet · 2026**

[🌐 Application en ligne](https://prog-manager.web.app) · [📘 Guide d’utilisation](docs/guide-utilisation.pdf) · [📄 Cahier des charges](docs/cahier-des-charges.pdf) · [📊 Rapport de projet](docs/rapport-de-projet.pdf)

<img src="docs/captures/apercu-projet.jpg" alt="Aperçu d’un projet dans PROJ-Manager" width="900">

</div>

---

## 📑 Sommaire

1. [📌 Description du projet](#-description-du-projet)
2. [🎯 Objectifs](#-objectifs)
3. [👥 Présentation de l’équipe](#-présentation-de-léquipe)
4. [⚙️ Technologies utilisées](#️-technologies-utilisées)
5. [🚀 Fonctionnalités](#-fonctionnalités)
6. [📸 Captures d’écran](#-captures-décran)
7. [🗂️ Structure du projet](#️-structure-du-projet)
8. [▶️ Installation et lancement](#️-installation-et-lancement)
9. [🔑 Comptes de démonstration](#-comptes-de-démonstration)
10. [🧪 Tests réalisés](#-tests-réalisés)
11. [📚 Documentation](#-documentation)
12. [⚠️ Limites connues et perspectives](#️-limites-connues-et-perspectives)
13. [📄 Licence](#-licence)
14. [🙏 Remerciements](#-remerciements)

---

## 📌 Description du projet

**PROJ-Manager** est une application web qui permet à une équipe informatique de gérer un projet **de bout en bout** : du cadrage jusqu’à la clôture, en appliquant les méthodes vues dans le module de gestion de projet.

### Le problème

Dans les petites équipes, les projets se suivent avec des messages, des tableurs et des notes dispersées. Résultat : tâches oubliées, échéances ratées, risques découverts trop tard et décisions non tracées. Les outils du marché (Jira, MS Project) sont payants par utilisateur, complexes et en anglais.

### Notre réponse

Un outil **simple, gratuit, en français (et en anglais et en arabe), utilisable hors connexion et partagé en temps réel**, qui réunit au même endroit :

- le **cadrage** : charte, objectifs SMART, business case, exigences MoSCoW, parties prenantes ;
- la **planification** : WBS, diagramme de Gantt, réseau PERT, chemin critique ;
- la **maîtrise** : valeur acquise (SPI, CPI), registres des risques, problèmes et changements, budget et réserves ;
- la **collaboration** : discussion d’équipe, fichiers, appel de groupe audio et vidéo ;
- la **livraison** : recette avec procès-verbal, clôture avec bilan et leçons apprises.

Chaque organisation cliente est représentée par un **sponsor** qui s’inscrit en payant un abonnement (paiement simulé). Ses chefs de projet et ses membres ne voient **que** les données de leur organisation.

> **Application en ligne :** [https://prog-manager.web.app](https://prog-manager.web.app)

---

## 🎯 Objectifs

**Objectif général :** livrer, d’ici le 29/11/2026, une application web fonctionnelle et en ligne qui permet à une équipe informatique de cadrer un projet, de le planifier, de répartir les tâches, de faire valider les livrables, de suivre les risques et le budget, et de voir l’avancement sur un seul écran.

**Objectifs spécifiques (SMART)**

| N° | Objectif | Indicateur | Échéance | Statut |
|:--:|---|---|:--:|:--:|
| OS1 | Maquettes des écrans principaux | Validées par l’encadrant | 25/10/2026 | ✅ |
| OS2 | Gestion des projets et des membres | Aucune erreur en test | 01/11/2026 | ✅ |
| OS3 | Tâches complètes et retards visibles | 100 % des tâches avec responsable et échéance | 08/11/2026 | ✅ |
| OS4 | Registre des risques | Score probabilité × impact calculé | 15/11/2026 | ✅ |
| OS5 | Tableau de bord | Avancement, SPI et CPI affichés | 22/11/2026 | ✅ |
| OS6 | Sécurité des rôles | 4 rôles testés, aucune action interdite acceptée | 22/11/2026 | ✅ |
| OS7 | Qualité | Au moins 90 % de tests réussis | 29/11/2026 | ✅ |
| OS8 | Inscription payante sans intervention | Compte actif dès le paiement | 16/11/2026 | ✅ |
| OS9 | Support des utilisateurs | Chaque demande a une référence | 16/11/2026 | ✅ |
| OS10 | Outils du cours | WBS, Gantt, PERT, valeur acquise, recette | 25/11/2026 | ✅ |
| OS11 | Mise en ligne | Adresse HTTPS, installable sur téléphone | 29/11/2026 | ✅ |

**Le projet en chiffres**

| Durée | Effort | Budget | Jalons | Exigences |
|:--:|:--:|:--:|:--:|:--:|
| 10 semaines<br>21/09 → 29/11/2026 | 200 heures<br>4 personnes × 5 h/semaine | 89 700 FDJ<br>(plafond : 200 000 FDJ) | 7 jalons<br>M1 à M7 | 51 exigences<br>25 Must · 18 Should · 8 Could |

---

## 👥 Présentation de l’équipe

| Membre | Rôle dans le projet | Responsabilités |
|---|---|---|
| **Dr Moubarak Barré Hassan** | Encadrant et sponsor | Approuve la charte et les phases, décide des changements importants, prononce la recette |
| **Abdoulkani Zakaria Omar** | Chef de projet | Planification, coordination, registres, budget, communication avec le sponsor |
| **Ali Elmi Adaweh** | Design et front-end | Maquettes, écrans, ergonomie, affichage sur téléphone |
| **Abdoulrahim Mohamed Abdi** | Back-end | Logique de l’application, calculs (PERT, valeur acquise), synchronisation |
| **Ahmed Aden Ahmed** | Données, tests et recette | Modèle de données, tests automatiques, critères d’acceptation |

---

## ⚙️ Technologies utilisées

| Domaine | Technologie | Utilisation |
|---|---|---|
| Interface | **HTML5, CSS3, JavaScript (ES2020)** | Application en un seul fichier, sans framework, thème clair et sombre |
| Hébergement | **Firebase Hosting** | Mise en ligne gratuite en HTTPS (offre Spark) |
| Base de données | **Cloud Firestore** | Données partagées en temps réel entre tous les appareils |
| Stockage local | **localStorage, IndexedDB** | Cache des données et des fichiers, fonctionnement hors connexion |
| Appels | **WebRTC** | Appel de groupe audio et vidéo de pair à pair, partage d’écran |
| Application installable | **Service Worker, Web App Manifest** | Installation sur téléphone et ordinateur, ouverture hors connexion |
| Sécurité | **Web Crypto (PBKDF2, SHA-256)** | Mots de passe et codes de récupération stockés uniquement sous forme d’empreinte |
| Documents | **Génération Word, PowerPoint, Excel et PDF dans le navigateur** | Charte, procès-verbal, rapports, présentations, exports |
| Tests | **Playwright (Node.js)** | Tests automatiques de l’interface, des droits et de la synchronisation |
| Outils | **Visual Studio Code, Figma, GitHub, Firebase CLI** | Développement, maquettes, partage du code, déploiement |

---

## 🚀 Fonctionnalités

### 👤 Côté client

#### Visiteur (sans compte)
- Site public : présentation, aide (démarrage rapide, règles, questions fréquentes, glossaire), nouveautés, mentions légales, conditions d’utilisation, confidentialité
- Inscription d’un sponsor avec choix de la formule et **paiement** par D-Money, Waafi, Visa ou Mastercard *(simulé)*
- Formulaire de support et suivi d’une demande par sa référence

#### Sponsor (organisation cliente)
- Abonnement mensuel ou annuel, reçus en PDF, renouvellement, **code de récupération** du mot de passe
- Création des chefs de projet et des projets
- **Portefeuille** : météo de tous les projets, programmes regroupant plusieurs projets
- Approbation de la **charte** et des **phases**, décision sur les **changements importants** et la réserve de gestion
- **Recette** : vérification des critères et **procès-verbal** exporté en Word
- Canal privé avec chaque chef de projet

#### Chef de projet
- Création des membres et constitution de l’équipe
- **Cadrage** : charte, objectifs SMART, business case, faisabilité, exigences MoSCoW, parties prenantes, plan de communication, plan qualité
- **Planification** : tâches et sous-tâches, dépendances (FS, SS, FF, SF), **WBS**, **Gantt**, **PERT**, chemin critique, estimation à 3 points, planning de référence, charge par personne, compression du délai
- **Maîtrise** : **valeur acquise** (SPI, CPI, courbe en S), registres des **risques** (score, EMV, opportunités), des **problèmes** et des **changements**, **budget** et réserves, alerte à 80 %
- Validation des **livrables** (versions, acceptation ou refus motivé), matrice **RACI**, **feuilles de temps**
- Réunions, comptes rendus hebdomadaires, méthodes agiles (sprints, backlog, Planning Poker, burndown)
- **Clôture** : listes de contrôle, bilan obligatoire, leçons apprises, archive ZIP
- 8 **agents** qui signalent automatiquement retards, dépassements et oublis

#### Membre
- Tableau de bord personnel, ses tâches, ses échéances
- Changement d’état des tâches, saisie des heures, dépôt des livrables
- Signalement d’un risque ou d’un blocage, demande de dépense

#### Pour tous les utilisateurs connectés
- **Discussion d’équipe** en temps réel avec fichiers, émojis et mentions @
- **Appel de groupe** audio ou vidéo jusqu’à 6 personnes, micro, caméra, partage d’écran
- **Photo de profil**, notifications, visite guidée, export de ses données, suppression de son compte
- Interface en **français, anglais et arabe**, thème clair et sombre, **téléphone** et ordinateur, **hors connexion**

### 🛡️ Côté administrateur

- Tableau de bord de la plateforme : sponsors, abonnements, paiements, montants encaissés (simulés)
- Réglage des **tarifs** et du délai de déconnexion automatique
- Suivi des sponsors (suspension possible uniquement sans abonnement en cours)
- Réponse aux demandes de **support**
- **Sauvegarde et restauration** complètes de la base, fichiers compris
- **Autotests** intégrés, relançables à tout moment
- État de la **base de données en ligne** (Firestore) et renvoi des données
- **Historique chaîné** de toutes les actions : une modification après coup est détectée
- L’administrateur ne voit **jamais** le contenu des projets des organisations

---

## 📸 Captures d’écran

| Planification : diagramme de Gantt | Réseau PERT et chemin critique |
|:--:|:--:|
| <img src="docs/captures/gantt.jpg" width="430"> | <img src="docs/captures/pert.jpg" width="430"> |
| **Valeur acquise (SPI, CPI)** | **Registre des risques** |
| <img src="docs/captures/valeur-acquise.jpg" width="430"> | <img src="docs/captures/risques.jpg" width="430"> |
| **Discussion en temps réel** | **Appel de groupe** |
| <img src="docs/captures/discussion.jpg" width="430"> | <img src="docs/captures/appel-de-groupe.jpg" width="430"> |
| **Portefeuille du sponsor** | **Espace administrateur** |
| <img src="docs/captures/portefeuille-sponsor.jpg" width="430"> | <img src="docs/captures/administrateur.jpg" width="430"> |

<p align="center"><img src="docs/captures/telephone.jpg" width="230" alt="PROJ-Manager sur téléphone"><br><em>Sur téléphone</em></p>

---

## 🗂️ Structure du projet

```text
proj-manager/
├── README.md                    ← ce document
├── LICENSE                      ← licence MIT
├── package.json                 ← scripts : npm test, npm run deploy
├── firebase.json                ← configuration Firebase (hébergement + base de données)
├── firestore.rules              ← règles d’accès de la base Firestore
├── .firebaserc                  ← projet Firebase utilisé (prog-manager)
│
├── public/                      ← APPLICATION MISE EN LIGNE (Firebase Hosting)
│   ├── index.html               ← l’application complète (HTML + CSS + JavaScript)
│   ├── sw.js                    ← service worker : cache et fonctionnement hors connexion
│   ├── manifest.webmanifest     ← installation sur téléphone et ordinateur
│   └── icon-192.png, icon-512.png
│
├── demo/
│   └── index.html               ← version de démonstration (données d’exemple, sans réseau)
│
├── src/                         ← modules principaux, lisibles séparément
│   ├── outils-du-cours.js       ← WBS, PERT, EMV, réserves, Scrum, recette, clôture…
│   ├── application-web.js       ← site public, visite guidée, données personnelles, déconnexion auto
│   ├── aide-et-pages-legales.js ← centre d’aide, glossaire, mentions légales, CGU
│   ├── synchronisation-firestore.js ← base partagée en temps réel (Firestore)
│   ├── appel-de-groupe.js       ← appel audio et vidéo (WebRTC)
│   ├── photo-de-profil.js       ← photo recadrée et synchronisée
│   └── donnees-de-depart.js     ← organisations et projets créés au premier lancement
│
├── tests/                       ← TESTS AUTOMATIQUES (Playwright)
│   ├── run-all.js               ← lance toutes les séries : npm test
│   ├── lib.js                   ← outils communs (connexion, vérifications)
│   ├── 00-autotests.js … 13-version-en-ligne.js
│   ├── fixtures/app-vierge.html ← application sans administrateur pré-créé
│   └── sync/                    ← synchronisation entre appareils (Firestore simulé)
│
└── docs/                        ← DOCUMENTATION DU PROJET
    ├── cahier-des-charges.pdf
    ├── rapport-de-projet.pdf    ← rapport en 30 parties
    ├── guide-utilisation.pdf
    ├── presentation-soutenance.pptx
    ├── guide-de-presentation.pdf
    └── captures/                ← captures d’écran utilisées dans ce README
```

> **Pourquoi un seul fichier ?** L’application tient dans `public/index.html` : aucun serveur à installer, un hébergement gratuit, une ouverture hors connexion. Le dossier `src/` présente séparément les modules les plus récents pour faciliter la lecture du code ; ils sont déjà intégrés dans `public/index.html`.

---

## ▶️ Installation et lancement

### 1. Essayer tout de suite
- **En ligne :** ouvrir [https://prog-manager.web.app](https://prog-manager.web.app)
- **Sans Internet :** ouvrir `demo/index.html` dans Chrome, Edge ou Firefox (double-clic)

### 2. Mettre en ligne sa propre copie (Firebase)
```bash
npm install -g firebase-tools          # outil en ligne de commande de Firebase
firebase login                         # connexion avec un compte Google
firebase use --add                     # choisir son projet Firebase
firebase deploy                        # envoie le site et les règles de la base
```
Avant le premier déploiement, créer la base dans la console Firebase : **Firestore Database › Créer une base de données** (emplacement `eur3`, mode production).

### 3. Lancer les tests
```bash
npm install
npx playwright install chromium
npm test
```

---

## 🔑 Comptes de démonstration

### Version en ligne ([prog-manager.web.app](https://prog-manager.web.app))

| Organisation | Rôle | E-mail | Mot de passe |
|---|---|---|---|
| Université de Djibouti | Sponsor | moubarak@univ.dj | `Moubarak@2026` |
| Université de Djibouti | Chef de projet | abdoulkani@univ.dj | `Abdoulkani@2026` |
| Université de Djibouti | Membre | ali@univ.dj | `Ali@2026` |
| Université de Djibouti | Membre | abdoulrahim@univ.dj | `Abdoulrahim@2026` |
| Université de Djibouti | Membre | ahmed@univ.dj | `Ahmed@2026` |
| NumériDji | Sponsor | hodan@numeridji.dj | `Hodan@2026` |
| NumériDji | Chef de projet | omar@numeridji.dj | `Omar@2026` |
| NumériDji | Cheffe de projet | deka@numeridji.dj | `Deka@2026` |

### Version de démonstration (`demo/index.html`)
Boutons « Comptes de démonstration » de l’écran de connexion ; mot de passe **`demo1234`**.

> Le compte administrateur n’est pas publié. Les mots de passe ne figurent jamais en clair dans le code : seule leur empreinte PBKDF2 y est stockée.

---

## 🧪 Tests réalisés

Les tests sont **automatiques** : ils ouvrent l’application dans un vrai navigateur (Chromium, via Playwright), jouent les scénarios de chaque rôle et vérifient le résultat. Ils ont été rejoués **après chaque modification**.

| Série | Ce qui est vérifié | Vérifications |
|---|---|:--:|
| `00-autotests` | Autotests intégrés (calculs PERT, valeur acquise, droits, données), sur l’application et la démo | 168 |
| `01-roles-et-droits` | Connexion, 4 rôles, cloisonnement des organisations, actions interdites | 35 |
| `02-projets-et-taches` | Projets, équipes, tâches, sous-tâches, livrables, validations | 80 |
| `03-paiement` | Inscription payante, contrôles des numéros, reçus, abonnements | 23 |
| `04-support-et-securite` | Support, mot de passe oublié, blocage après 5 essais, sauvegarde et restauration | 98 |
| `05-ecrans-et-telephone` | Tous les écrans par rôle, sur ordinateur et téléphone, thème sombre | 169 |
| `06-planification` | WBS, Gantt, PERT, chemin critique, planning de référence | 62 |
| `07-documents` | Documents Word, PowerPoint, Excel et PDF générés | 25 |
| `08-pilotage` | Valeur acquise, budget, réserves, feuilles de temps, comptes rendus | 49 |
| `09-registres` | Registres des risques, problèmes et changements | 32 |
| `10-agents` | Les 8 agents d’alerte | 14 |
| `11-notions-du-cours` | EMV, opportunités, Scrum, recette et PV, clôture, RACI, programmes | 35 |
| `12-application-web` | Site public, aide, visite guidée, données personnelles, déconnexion automatique | 31 |
| `13-version-en-ligne` | Version en ligne : administrateur pré-créé, données de départ, aucun mot de passe en clair | 3 |
| `sync/01-synchronisation` | Messages, fichiers et suppressions partagés entre 3 appareils | 23 |
| `sync/02-hors-connexion` | Démarrage et utilisation sans réseau, envoi au retour du réseau | 7 |
| `sync/03-photo-et-appel` | Photo de profil, appel de groupe à 3 (audio, vidéo, micro, caméra) | 23 |
| `sync/04-recette-et-cloture` | Le sponsor prononce la recette, le chef de projet clôture | 4 |
| **Total** | | **881 ✅** |

**Résultat : 100 % de réussite, aucune erreur JavaScript.**

Autres contrôles réalisés :
- **Affichage sur téléphone** : aucune page ne déborde à 375 et 390 pixels de large (série 05)
- **Synchronisation** : trois appareils simulés échangent messages et fichiers, y compris avec une coupure du réseau (dossier `tests/sync`)
- **Appel de groupe** : trois navigateurs connectés en audio et vidéo avec caméra et micro simulés (série `sync/03`)
- **Sécurité** : 100 % des actions interdites refusées, même forcées depuis la console du navigateur ; aucun mot de passe ni numéro de carte en clair
- **Revue de code en binôme** et **recette** par le sponsor sur les 17 critères d’acceptation

---

## 📚 Documentation

| Document | Contenu |
|---|---|
| [Cahier des charges](docs/cahier-des-charges.pdf) | 51 exigences fonctionnelles, 17 non fonctionnelles, 20 règles de gestion, critères d’acceptation |
| [Rapport de projet](docs/rapport-de-projet.pdf) | Rapport en 30 parties : cadrage, planification, maîtrise, réalisation, tests, bilan |
| [Guide d’utilisation](docs/guide-utilisation.pdf) | Prise en main par rôle, règles de l’application, questions fréquentes |
| [Présentation de soutenance](docs/presentation-soutenance.pptx) | 31 diapositives (22 parties + démonstration), paroles dans les notes |
| [Guide de présentation](docs/guide-de-presentation.pdf) | Déroulé, paroles, démonstration pas à pas, questions du jury |

---

## ⚠️ Limites connues et perspectives

| Limite actuelle | Perspective |
|---|---|
| Le paiement est **simulé** (aucun opérateur n’est contacté) | Contrat avec D-Money, Waafi ou une banque |
| Pas encore de **Firebase Authentication** (les comptes sont gérés par l’application) | Connexion Firebase Authentication et règles Firestore par utilisateur |
| Appels de pair à pair : certains réseaux très fermés bloquent la connexion | Serveur relais TURN |
| Pas de notifications par e-mail | Envoi d’e-mails par Firebase Functions |
| Application web uniquement | Application mobile native |

---

## 📄 Licence

Ce projet est distribué sous **licence MIT** : voir le fichier [LICENSE](LICENSE).

© 2026 Abdoulkani Zakaria Omar, Ali Elmi Adaweh, Abdoulrahim Mohamed Abdi, Ahmed Aden Ahmed.

---

## 🙏 Remerciements

Nous remercions chaleureusement **Dr Moubarak Barré Hassan**, notre encadrant, pour son enseignement du module de gestion de projet, ses revues exigeantes et sa disponibilité tout au long du projet. Son double rôle d’encadrant et de sponsor nous a permis de vivre un vrai projet, avec ses décisions, ses changements et sa recette.

Nous remercions aussi l’**Université de Djibouti** et le département d’informatique pour le cadre de cette formation, ainsi que les **utilisateurs testeurs** qui ont essayé l’application et nous ont fait part de leurs remarques.

<div align="center">

**PROJ-Manager** · Université de Djibouti · 2026

</div>
