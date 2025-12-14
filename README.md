# TeamUp Backend MVP

Plateforme d'événements communautaires - Backend API avec architecture DDD Clean

## 🚀 Démarrage Rapide

### Prérequis
- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- npm ou yarn

### Installation

1. **Cloner et installer les dépendances**
```bash
git clone <repo-url>
cd teamup-backend
npm install
```

2. **Configuration environnement**
```bash
cp .env.example .env
# Éditer .env avec vos valeurs
```

3. **Démarrer avec Docker (recommandé)**
```bash
docker-compose -f docker-compose.dev.yml up -d
```

4. **Ou démarrer manuellement**
```bash
# Démarrer PostgreSQL et Redis localement
npm run start:dev
```

### Accès
- **API**: http://localhost:3000/api/v1
- **Documentation Swagger**: http://localhost:3000/api/v1/docs
- **Base de données**: localhost:5432 (teamup_db)
- **Redis**: localhost:6379

## 📋 Fonctionnalités MVP

### ✅ Phase 1 - Core (Semaines 1-2)
- [x] Setup architecture DDD + Clean Architecture
- [x] Configuration NestJS + TypeScript
- [x] Base de données PostgreSQL + TypeORM
- [x] Cache Redis
- [x] Documentation Swagger
- [x] Structure des modules par domaine
- [ ] Authentification JWT + OAuth Google
- [ ] Gestion des profils utilisateurs
- [ ] CRUD événements basique

### 🔄 Phase 2 - Découverte (Semaine 3)
- [ ] Algorithme de ranking par proximité
- [ ] Filtres et recherche d'événements
- [ ] Géolocalisation (IP + GPS)
- [ ] Système de commentaires
- [ ] Inscriptions aux événements

### 💰 Phase 3 - Monétisation (Semaine 4)
- [ ] Système de boost payant
- [ ] Intégration Stripe (FR/EU)
- [ ] Intégration Paystack (SN)
- [ ] Notifications email transactionnelles

### 🛡️ Phase 4 - Modération (Semaine 5)
- [ ] Système de signalements
- [ ] Interface admin de modération
- [ ] Analytics et métriques de base

### 🎯 Phase 5 - Polish (Semaine 6)
- [ ] Tests complets (unit + integration + e2e)
- [ ] Optimisations performance
- [ ] Monitoring et logs
- [ ] Déploiement production

## 🏗️ Architecture

### Structure DDD
```
src/
├── shared/           # Code partagé (base classes, utils)
├── users/           # Domaine Utilisateurs
├── events/          # Domaine Événements  
├── interactions/    # Domaine Interactions (commentaires, signalements)
├── boost/           # Domaine Boost & Monétisation
├── notifications/   # Domaine Notifications
├── geolocation/     # Domaine Géolocalisation
├── admin/           # Domaine Administration
└── config/          # Configuration
```

### Couches par domaine
- **Domain**: Entités, Value Objects, Services métier
- **Application**: Cas d'usage, DTOs, Services applicatifs
- **Infrastructure**: Repositories, Services externes
- **Presentation**: Controllers, API REST

## 🔧 Commandes Utiles

```bash
# Développement
npm run start:dev          # Démarrage en mode watch
npm run build             # Build production
npm run start:prod        # Démarrage production

# Base de données
npm run migration:generate # Générer migration
npm run migration:run     # Exécuter migrations
npm run seed             # Peupler données de test

# Tests
npm run test             # Tests unitaires
npm run test:e2e         # Tests end-to-end
npm run test:cov         # Couverture de code

# Qualité code
npm run lint             # ESLint
npm run format           # Prettier
```

## 📚 Documentation API

La documentation Swagger est disponible à `/api/v1/docs` avec :
- Tous les endpoints documentés
- Schémas de données (DTOs)
- Exemples de requêtes/réponses
- Authentification JWT intégrée

## 🌍 Géolocalisation

### Zones pilotes MVP
- **Dakar** (Sénégal)
- **Paris** (France) 
- **Nice** (France)
- **Grasse** (France)

### Algorithme de ranking
1. **Proximité** (buckets par rayon)
2. **Date** (événements à venir prioritaires)
3. **Popularité** (nombre d'inscrits)
4. **Boost** (événements sponsorisés)

## 💳 Monétisation

### Plans de boost
- **24h**: 4,99€ / 3 000 CFA
- **7 jours**: 14,99€ / 9 000 CFA

### Paiements
- **Stripe** (France/Europe)
- **Paystack** (Sénégal)

## 🔐 Sécurité

- Authentification JWT + refresh tokens
- Rate limiting (100 req/min par IP)
- Validation des inputs (class-validator)
- Sanitisation des données
- Headers de sécurité (Helmet)
- CORS configuré

## 📊 Monitoring

### Métriques MVP
- DAU/WAU/MAU
- Taux de conversion visiteur → membre
- Créations d'événements
- Inscriptions par événement
- Performance des boosts

## 🚀 Déploiement

### Environnements
- **Développement**: Docker local
- **Staging**: Railway/Fly.io
- **Production**: Railway/Fly.io + CDN

### CI/CD
- Tests automatisés
- Build et déploiement automatique
- Rollback en cas d'erreur

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/amazing-feature`)
3. Commit les changements (`git commit -m 'Add amazing feature'`)
4. Push vers la branche (`git push origin feature/amazing-feature`)
5. Ouvrir une Pull Request

## 📄 Licence

MIT License - voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

**TeamUp** - Faciliter la création et la rencontre de communautés locales 🎉