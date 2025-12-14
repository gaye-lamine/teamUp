# TeamUp Backend MVP - Checklist

Basé sur le cahier des charges MVP v1 - Zones pilotes : Dakar, Paris, Nice, Grasse

## 🏗️ Infrastructure & Setup

### Configuration de base
- [x] Setup NestJS avec TypeScript
- [x] Configuration PostgreSQL
- [x] Configuration des variables d'environnement
- [x] Setup Swagger/OpenAPI
- [x] Configuration CORS
- [x] Rate limiting de base

## 👤 Comptes utilisateurs

### Authentification
- [x] Inscription par email/mot de passe
- [x] Connexion par email/mot de passe
- [ ] Connexion Google (optionnelle)
- [x] Réinitialisation mot de passe
- [x] JWT tokens

### API Endpoints Auth
- [x] POST /auth/register
- [x] POST /auth/login
- [ ] POST /auth/google (optionnel)
- [x] POST /auth/forgot-password
- [x] POST /auth/reset-password

## 👤 Profils utilisateurs

### Gestion profil
- [x] Photo de profil (optionnelle)
- [x] Prénom/nom ou pseudo
- [x] Bio courte
- [x] Ville (détectée auto, modifiable)
- [x] Année de naissance
- [x] Centres d'intérêt (tags)

### API Endpoints Profil
- [x] GET /auth/profile
- [x] PUT /auth/profile
- [x] GET /users/:id

## 🎉 Création d'événement

### Formulaire 3 étapes
- [x] Étape 1 : Titre, description, tags
- [x] Étape 2 : Date/heure début/fin, adresse, ville, coordonnées
- [x] Étape 3 : Capacité max, tranche d'âge, options (dress code, matériel), visibilité, approbation manuelle
- [x] Aperçu événement
- [x] Publication immédiate
- [x] URL publique partageable

### API Endpoints Événements
- [x] POST /events
- [x] GET /events/:id
- [x] PUT /events/:id
- [x] DELETE /events/:id

## 🔍 Découverte des événements

### Fil principal
- [x] Classement par proximité géographique
- [x] Classement par date à venir
- [x] Filtres : ville, date, tags
- [x] Recherche textuelle
- [ ] Carte interactive légère

### API Endpoints Découverte
- [x] GET /events (avec filtres)
- [x] GET /events/nearby
- [x] GET /events/search

## 👥 Inscription et participants

### Gestion participants
- [x] Inscription 1 clic (si capacité + âge OK)
- [x] Désinscription
- [x] Compteur participants automatique
- [x] Mode approbation : liste demandes, accept/reject

### API Endpoints Participants
- [x] POST /events/:id/join
- [x] DELETE /events/:id/leave
- [x] GET /events/:id/participants
- [x] POST /events/:id/participants/:userId/approve
- [x] POST /events/:id/participants/:userId/reject

## 💬 Commentaires publics

### Commentaires de base
- [x] Commentaires publics sur page événement
- [x] Suppression par auteur ou admin

### API Endpoints Commentaires
- [x] POST /events/:id/comments
- [x] GET /events/:id/comments
- [x] DELETE /comments/:id

## 🌍 Géolocalisation

### Détection localisation
- [x] Détection ville via IP au premier accès
- [x] Message info utilisation localisation
- [x] Modification manuelle ville
- [x] Géolocalisation précise (opt-in)
- [x] Persistance ville (session/cookie)

### API Endpoints Géolocalisation
- [x] GET /geolocation/detect
- [x] GET /geolocation/cities
- [x] POST /geolocation/set-city

## 📧 Notifications email

### Emails transactionnels
- [x] Confirmation création compte
- [x] Confirmation création événement
- [x] Confirmation inscription
- [x] Confirmation désinscription
- [x] Rappel J-1
- [x] Rappel H-2
- [x] Notification annulation/modification

### Service Email
- [x] Intégration Resend ou SendGrid
- [x] Templates emails
- [x] Génération fichiers .ics

## 🛡️ Modération et sécurité

### Signalements
- [x] Bouton signalement (spam, inapproprié, faux)
- [x] Interface admin modération

### API Endpoints Modération
- [x] POST /events/:id/report
- [x] GET /admin/reports
- [x] PUT /admin/reports/:id/resolve

## 🔧 Administration

### Interface admin
- [x] Masquage/suppression événements
- [x] Suppression commentaires
- [x] Bannissement utilisateurs
- [x] Journal actions admin

### Statistiques de base
- [x] Nombre total utilisateurs
- [x] Nombre événements créés
- [x] Inscriptions par événement
- [x] Activité par ville

### API Endpoints Admin
- [x] GET /admin/stats
- [x] PUT /admin/events/:id/moderate
- [x] PUT /admin/users/:id/ban

## 📱 API Standards

### Documentation
- [x] Swagger complet
- [x] Exemples requêtes/réponses
- [x] Codes d'erreur standardisés

### Sécurité
- [x] Validation inputs
- [x] Authentification JWT
- [x] Rate limiting
- [x] CORS configuré

---

## 🎯 Règles métier MVP

### Classement événements
- Proximité géographique (priorité 1)
- Date la plus proche (priorité 2)
- Nombre d'inscriptions (priorité 3)

### Rayons par défaut
- Dakar, Paris : 0–10 km
- Nice, Grasse : 0–20 km
- Extension auto si < 10 événements

### Zones pilotes
- Dakar (Sénégal)
- Paris (France)
- Nice (France)
- Grasse (France)

---

## 📋 Priorisation MVP

### Phase 1 - Core (Semaine 1)
- Infrastructure & setup
- Authentification de base
- Profils utilisateurs

### Phase 2 - Événements (Semaine 2)
- Création événements
- Découverte de base
- Inscription/désinscription

### Phase 3 - Social (Semaine 3)
- Commentaires
- Géolocalisation
- Notifications email

### Phase 4 - Modération (Semaine 4)
- Signalements
- Interface admin
- Statistiques

---

## ✅ Critères de succès MVP

- [x] Créer un événement en < 2 minutes
- [x] Feed événements par proximité
- [x] Inscription 1 clic
- [x] 4 villes pilotes fonctionnelles
- [x] Notifications email automatiques
- [x] Modération de base opérationnelle

---

**Objectif : MVP fonctionnel en 4 semaines maximum**