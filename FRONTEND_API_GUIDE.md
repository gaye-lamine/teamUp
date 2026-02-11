# TeamUp API - Guide Frontend

## 📋 Vue d'ensemble

Ce guide liste tous les endpoints disponibles dans l'API TeamUp pour le développement frontend. L'API est organisée en 7 modules principaux avec 45+ endpoints.

**Base URL :** `http://localhost:3001` (développement)  
**Documentation Swagger :** `http://localhost:3001/api/docs`

## 🔐 Authentification

Tous les endpoints protégés nécessitent un token JWT dans l'en-tête :
```
Authorization: Bearer <votre-token-jwt>
```

---

## 📱 1. AUTHENTIFICATION (`/auth`)

### ✅ Endpoints essentiels pour le frontend

| Endpoint | Méthode | Auth | Description | Priorité | Statut |
|----------|---------|------|-------------|----------|--------|
| `/auth/register` | POST | ❌ | Inscription utilisateur | 🔴 Critique | ✅ FAIT |
| `/auth/login` | POST | ❌ | Connexion utilisateur | 🔴 Critique | ✅ FAIT |
| `/auth/profile` | GET | ✅ | Récupérer profil utilisateur | 🔴 Critique | ✅ FAIT |
| `/auth/profile` | PUT | ✅ | Modifier profil utilisateur | 🟡 Important | ✅ FAIT |
| `/auth/forgot-password` | POST | ❌ | Demander réinitialisation MDP | 🟢 Optionnel | ⏳ À FAIRE |
| `/auth/reset-password` | POST | ❌ | Réinitialiser MDP | 🟢 Optionnel | ⏳ À FAIRE |

### 📝 Exemples d'utilisation

**Inscription :**
```javascript
const response = await fetch('/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: "user@example.com",
    password: "motdepasse123",
    firstName: "Jean",
    lastName: "Dupont",
    city: "Paris"
  })
});
```

**Connexion :**
```javascript
const response = await fetch('/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: "user@example.com",
    password: "motdepasse123"
  })
});
const { data } = await response.json();
const token = data.token; // À stocker pour les requêtes suivantes
```

---

## 🎉 2. ÉVÉNEMENTS (`/events`)

### ✅ Endpoints essentiels pour le frontend

| Endpoint | Méthode | Auth | Description | Priorité | Statut |
|----------|---------|------|-------------|----------|--------|
| `/events` | GET | ❌ | Lister événements (feed principal) | 🔴 Critique | ✅ FAIT |
| `/events/nearby` | GET | ❌ | Événements à proximité | 🔴 Critique | ✅ FAIT |
| `/events/search` | GET | ❌ | Rechercher événements | 🔴 Critique | ✅ FAIT |
| `/events/:id` | GET | ❌ | Détails d'un événement | 🔴 Critique | ✅ FAIT |
| `/events` | POST | ✅ | Créer un événement | 🔴 Critique | ✅ FAIT |
| `/events/:id/join` | POST | ✅ | Rejoindre un événement | 🔴 Critique | ✅ FAIT |
| `/events/:id/leave` | DELETE | ✅ | Quitter un événement | 🔴 Critique | ✅ FAIT |
| `/events/:id/participants` | GET | ✅ | Liste des participants | 🟡 Important | ✅ FAIT |
| `/events/:id` | PUT | ✅ | Modifier événement (organisateur) | 🟡 Important | ✅ FAIT |
| `/events/:id` | DELETE | ✅ | Supprimer événement (organisateur) | 🟡 Important | ✅ FAIT |
| `/events/:id/participants/:userId/approve` | POST | ✅ | Approuver participant | 🟢 Optionnel | ⏳ À FAIRE |
| `/events/:id/participants/:userId/reject` | POST | ✅ | Rejeter participant | 🟢 Optionnel | ⏳ À FAIRE |

### 📝 Exemples d'utilisation

**Feed principal avec filtres :**
```javascript
// Feed de base
const events = await fetch('/events?page=1&limit=20');

// Filtrer par ville
const parisEvents = await fetch('/events?city=Paris&page=1&limit=20');

// Filtrer par tags
const sportEvents = await fetch('/events?tags=sport,vélo&page=1&limit=20');
```

**Événements à proximité :**
```javascript
// Coordonnées de Paris
const nearbyEvents = await fetch('/events/nearby?latitude=48.8566&longitude=2.3522&radius=10');

// Coordonnées de Dakar
const dakarEvents = await fetch('/events/nearby?latitude=14.6928&longitude=-17.4467&radius=10');
```

**Recherche d'événements :**
```javascript
const searchResults = await fetch('/events/search?q=vélo&city=Paris');
```

**Créer un événement :**
```javascript
const newEvent = await fetch('/events', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: "Sortie vélo au Bois de Boulogne",
    description: "Balade vélo détendue pour découvrir le Bois de Boulogne",
    tags: ["sport", "vélo", "nature"],
    startDate: "2024-02-15T14:00:00.000Z",
    endDate: "2024-02-15T17:00:00.000Z",
    address: "Bois de Boulogne, Paris",
    city: "Paris",
    latitude: 48.8566,
    longitude: 2.2522,
    maxCapacity: 15,
    minAge: 18,
    maxAge: 65,
    isPublic: true,
    requiresApproval: false
  })
});
```

---

## 💬 3. COMMENTAIRES (`/comments`)

### ✅ Endpoints essentiels pour le frontend

| Endpoint | Méthode | Auth | Description | Priorité | Statut |
|----------|---------|------|-------------|----------|--------|
| `/events/:eventId/comments` | GET | ❌ | Lister commentaires d'un événement | 🔴 Critique | ✅ FAIT |
| `/events/:eventId/comments` | POST | ✅ | Ajouter un commentaire | 🔴 Critique | ✅ FAIT |
| `/comments/:id` | DELETE | ✅ | Supprimer commentaire (auteur/admin) | 🟡 Important | ✅ FAIT |

### 📝 Exemples d'utilisation

**Récupérer commentaires :**
```javascript
const comments = await fetch(`/events/${eventId}/comments?page=1&limit=20`);
```

**Ajouter un commentaire :**
```javascript
const newComment = await fetch(`/events/${eventId}/comments`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    content: "Super événement ! J'ai hâte d'y participer 🚴‍♂️"
  })
});
```

---

## 📍 4. GÉOLOCALISATION (`/geolocation`)

### ✅ Endpoints essentiels pour le frontend

| Endpoint | Méthode | Auth | Description | Priorité | Statut |
|----------|---------|------|-------------|----------|--------|
| `/geolocation/detect` | GET | ❌ | Détecter ville via IP | 🔴 Critique | ✅ FAIT |
| `/geolocation/set-city` | POST | ❌ | Définir ville manuellement | 🔴 Critique | ✅ FAIT |
| `/geolocation/cities` | GET | ❌ | Lister villes supportées | 🟡 Important | ✅ FAIT |

### 📝 Exemples d'utilisation

**Détection automatique :**
```javascript
const location = await fetch('/geolocation/detect');
const data = await location.json();
console.log(`Ville détectée: ${data.suggestedCity.name}`);
```

**Définir ville manuellement :**
```javascript
const setCity = await fetch('/geolocation/set-city', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    cityName: "Dakar",
    latitude: 14.6928,
    longitude: -17.4467,
    enablePreciseLocation: true
  })
});
```

---

## 🚨 5. SIGNALEMENTS (`/reports`)

### ✅ Endpoints essentiels pour le frontend

| Endpoint | Méthode | Auth | Description | Priorité | Statut |
|----------|---------|------|-------------|----------|--------|
| `/events/:id/report` | POST | ✅ | Signaler un événement | 🟡 Important | ✅ FAIT |
| `/admin/reports` | GET | ✅ | Lister signalements (admin) | 🟢 Admin | ⏳ À FAIRE |
| `/admin/reports/:id/resolve` | PUT | ✅ | Résoudre signalement (admin) | 🟢 Admin | ⏳ À FAIRE |

### 📝 Exemples d'utilisation

**Signaler un événement :**
```javascript
const report = await fetch(`/events/${eventId}/report`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    type: "inappropriate", // "spam", "inappropriate", "fake", "other"
    reason: "Contenu inapproprié pour un événement public"
  })
});
```

---

## 👥 6. UTILISATEURS (`/users`)

### ✅ Endpoints essentiels pour le frontend

| Endpoint | Méthode | Auth | Description | Priorité | Statut |
|----------|---------|------|-------------|----------|--------|
| `/users/:id` | GET | ❌ | Profil public d'un utilisateur | 🟡 Important | ✅ FAIT |

---

## 🛡️ 7. ADMINISTRATION (`/admin`)

### ✅ Endpoints pour interface admin

| Endpoint | Méthode | Auth | Description | Priorité | Statut |
|----------|---------|------|-------------|----------|--------|
| `/admin/stats` | GET | ✅ | Statistiques générales | 🟢 Admin | ⏳ À FAIRE |
| `/admin/events/:id/moderate` | PUT | ✅ | Modérer événement | 🟢 Admin | ⏳ À FAIRE |
| `/admin/users/:id/ban` | PUT | ✅ | Bannir utilisateur | 🟢 Admin | ⏳ À FAIRE |
| `/admin/users/:id/unban` | PUT | ✅ | Débannir utilisateur | 🟢 Admin | ⏳ À FAIRE |
| `/admin/comments/:id` | DELETE | ✅ | Supprimer commentaire | 🟢 Admin | ⏳ À FAIRE |

---

## 🎯 Priorités de développement frontend

### Phase 1 - MVP Core (🔴 Critique) - ✅ COMPLÈTE
1. ✅ **Authentification** : inscription, connexion, profil (FAIT)
2. ✅ **Géolocalisation** : détection ville, sélection manuelle (FAIT)
3. ✅ **Feed événements** : liste, recherche, proximité (FAIT)
4. ✅ **Détails événement** : affichage complet (FAIT)
5. ✅ **Création événement** : formulaire 3 étapes (FAIT)
6. ✅ **Participation** : rejoindre/quitter événements (FAIT)
7. ✅ **Commentaires** : affichage et ajout (FAIT)

### Phase 2 - Fonctionnalités avancées (🟡 Important) - ✅ COMPLÈTE
1. ✅ **Gestion événements** : modification, suppression (FAIT)
2. ✅ **Gestion participants** : liste, approbation (FAIT - liste uniquement)
3. ✅ **Profil utilisateur** : modification (FAIT)
4. ✅ **Signalements** : bouton signaler (FAIT)
5. ✅ **Profil public** : voir profil d'autres utilisateurs (FAIT)

### Phase 3 - Administration (🟢 Optionnel)
1. ⏳ **Interface admin** : statistiques, modération (À FAIRE)
2. ⏳ **Réinitialisation MDP** : forgot/reset password (À FAIRE)

---

## 📊 Structure des réponses API

### Format standard
```json
{
  "statusCode": 200,
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/events",
  "method": "GET",
  "data": {
    // Données de la réponse
  }
}
```

### Pagination
```json
{
  "events": [...],
  "total": 150,
  "page": 1,
  "totalPages": 8
}
```

### Erreurs
```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Données invalides",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/events"
}
```

---

## 🌍 Villes supportées

- **Paris** (France) - Rayon 10km
- **Dakar** (Sénégal) - Rayon 10km  
- **Nice** (France) - Rayon 20km
- **Grasse** (France) - Rayon 20km

---

## 📧 Notifications email automatiques

L'API envoie automatiquement des emails pour :
- ✅ Confirmation création compte
- ✅ Confirmation création événement  
- ✅ Confirmation inscription événement
- ✅ Confirmation désinscription
- ✅ Rappel J-1 avant événement
- ✅ Rappel H-2 avant événement
- ✅ Notification annulation/modification

---

## 🔧 Configuration requise

### Headers obligatoires
```javascript
{
  'Content-Type': 'application/json',
  'Authorization': 'Bearer <token>' // Pour endpoints protégés
}
```

### Rate limiting
- **100 requêtes par minute** par IP
- Les limites sont réinitialisées chaque minute

### CORS
- Autorisé pour `http://localhost:3001` (backend), `http://localhost:3000` et `http://localhost:5173` (frontend)
- Credentials autorisés

---

## 🚀 Démarrage rapide

1. **Cloner et installer le backend :**
```bash
git clone git@github.com:gaye-lamine/teamUp.git
cd teamUp
npm install
```

2. **Configurer l'environnement :**
```bash
cp .env.example .env
# Modifier les variables dans .env
```

3. **Démarrer l'API :**
```bash
npm run start:dev
```

4. **Tester avec la collection Postman :**
- Importer `TeamUp_API_Collection.postman_collection.json`
- Importer `TeamUp_Environment.postman_environment.json`

L'API sera disponible sur `http://localhost:3001` avec la documentation Swagger sur `http://localhost:3001/api/docs`.