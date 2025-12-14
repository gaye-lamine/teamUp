# TeamUp API Documentation

## Vue d'ensemble

L'API TeamUp est une API REST qui permet de gérer une plateforme d'événements locaux dans 4 villes pilotes : Paris, Dakar, Nice et Grasse.

## URL de base

- **Développement :** `http://localhost:3000`
- **Production :** `https://api.teamup.com`
- **Documentation Swagger :** `/api/docs`

## Authentification

L'API utilise l'authentification JWT (JSON Web Token). Après connexion ou inscription, vous recevez un token à inclure dans l'en-tête de vos requêtes :

```http
Authorization: Bearer <votre-token-jwt>
```

### Obtenir un token

```bash
# Inscription
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "motdepasse123",
    "firstName": "Jean",
    "lastName": "Dupont"
  }'

# Connexion
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "motdepasse123"
  }'
```

## Codes de statut HTTP

| Code | Signification | Description |
|------|---------------|-------------|
| 200 | OK | Requête réussie |
| 201 | Created | Ressource créée avec succès |
| 400 | Bad Request | Données invalides ou manquantes |
| 401 | Unauthorized | Token manquant ou invalide |
| 403 | Forbidden | Accès refusé (permissions insuffisantes) |
| 404 | Not Found | Ressource non trouvée |
| 409 | Conflict | Conflit (ex: email déjà utilisé) |
| 429 | Too Many Requests | Rate limit dépassé (100 req/min) |
| 500 | Internal Server Error | Erreur serveur interne |

## Format des réponses

### Réponse de succès

```json
{
  "statusCode": 200,
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/events",
  "method": "GET",
  "data": {
    // Données de la réponse
  },
  "meta": {
    // Métadonnées (pagination, etc.)
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

### Réponse d'erreur

```json
{
  "statusCode": 400,
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/events",
  "method": "POST",
  "error": "Bad Request",
  "message": [
    "Le titre est requis",
    "La date doit être dans le futur"
  ]
}
```

## Pagination

Les endpoints de liste supportent la pagination via les paramètres de requête :

- `page` : Numéro de page (défaut: 1)
- `limit` : Nombre d'éléments par page (défaut: 20, max: 100)

```bash
curl "http://localhost:3000/events?page=2&limit=10"
```

## Rate Limiting

- **Limite :** 100 requêtes par minute par adresse IP
- **En-têtes de réponse :**
  - `X-RateLimit-Limit` : Limite totale
  - `X-RateLimit-Remaining` : Requêtes restantes
  - `X-RateLimit-Reset` : Timestamp de réinitialisation

## Endpoints principaux

### 🔐 Authentification

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/auth/register` | Inscription | Non |
| POST | `/auth/login` | Connexion | Non |
| GET | `/auth/profile` | Profil utilisateur | Oui |
| PUT | `/auth/profile` | Modifier profil | Oui |
| POST | `/auth/forgot-password` | Mot de passe oublié | Non |
| POST | `/auth/reset-password` | Réinitialiser mot de passe | Non |

### 🎉 Événements

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| GET | `/events` | Lister événements | Non |
| GET | `/events/nearby` | Événements à proximité | Non |
| GET | `/events/search` | Rechercher événements | Non |
| POST | `/events` | Créer événement | Oui |
| GET | `/events/:id` | Détails événement | Non |
| PUT | `/events/:id` | Modifier événement | Oui |
| DELETE | `/events/:id` | Supprimer événement | Oui |

### 👥 Participants

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/events/:id/join` | Rejoindre événement | Oui |
| DELETE | `/events/:id/leave` | Quitter événement | Oui |
| GET | `/events/:id/participants` | Liste participants | Oui |
| POST | `/events/:id/participants/:userId/approve` | Approuver participant | Oui |
| POST | `/events/:id/participants/:userId/reject` | Rejeter participant | Oui |

### 💬 Commentaires

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| GET | `/events/:id/comments` | Commentaires événement | Non |
| POST | `/events/:id/comments` | Ajouter commentaire | Oui |
| DELETE | `/comments/:id` | Supprimer commentaire | Oui |

### 🌍 Géolocalisation

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| GET | `/geolocation/detect` | Détecter ville via IP | Non |
| POST | `/geolocation/set-city` | Définir ville manuellement | Non |
| GET | `/geolocation/cities` | Villes supportées | Non |

### 🚨 Signalements

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/events/:id/report` | Signaler événement | Oui |
| GET | `/admin/reports` | Liste signalements | Admin |
| PUT | `/admin/reports/:id/resolve` | Résoudre signalement | Admin |

### 🔧 Administration

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| GET | `/admin/stats` | Statistiques plateforme | Admin |
| PUT | `/admin/events/:id/moderate` | Modérer événement | Admin |
| PUT | `/admin/users/:id/ban` | Bannir utilisateur | Admin |
| DELETE | `/admin/comments/:id` | Supprimer commentaire | Admin |

## Exemples d'utilisation

### Créer un événement

```bash
curl -X POST http://localhost:3000/events \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Match de football",
    "description": "Match amical au parc",
    "startDate": "2024-02-15T14:00:00Z",
    "endDate": "2024-02-15T16:00:00Z",
    "address": "Parc des Princes, Paris",
    "city": "Paris",
    "latitude": 48.8414,
    "longitude": 2.2531,
    "maxCapacity": 20,
    "minAge": 16,
    "maxAge": 35,
    "tags": ["sport", "football"],
    "isPublic": true,
    "requiresApproval": false
  }'
```

### Rechercher des événements

```bash
# Par proximité (Paris)
curl "http://localhost:3000/events/nearby?latitude=48.8566&longitude=2.3522&radius=10"

# Par ville et tags
curl "http://localhost:3000/events?city=Paris&tags=sport,musique&page=1&limit=10"

# Recherche textuelle
curl "http://localhost:3000/events/search?q=football&city=Paris"
```

### Rejoindre un événement

```bash
curl -X POST http://localhost:3000/events/uuid-123/join \
  -H "Authorization: Bearer <token>"
```

## Villes pilotes

| Ville | Pays | Rayon par défaut | Coordonnées |
|-------|------|------------------|-------------|
| Paris | France | 10 km | 48.8566, 2.3522 |
| Dakar | Sénégal | 10 km | 14.6928, -17.4467 |
| Nice | France | 20 km | 43.7102, 7.2620 |
| Grasse | France | 20 km | 43.6584, 6.9225 |

## Règles métier

### Classement des événements
1. **Proximité géographique** (priorité 1)
2. **Date la plus proche** (priorité 2)  
3. **Nombre d'inscriptions** (priorité 3)

### Validation des événements
- Date de début dans le futur
- Date de fin après la date de début
- Capacité entre 2 et 1000 participants
- Âge minimum ≥ 13 ans
- Âge maximum ≤ 100 ans

### Modération automatique
- 3 signalements résolus → événement masqué automatiquement
- Utilisateur banni → tous ses événements masqués

## Support et contact

- **Documentation Swagger :** `/api/docs`
- **Support :** support@teamup.com
- **Status API :** https://status.teamup.com