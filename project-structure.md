# TeamUp Backend - Structure du Projet

## 🏗️ Architecture DDD Clean

```
teamup-backend/
├── src/
│   ├── shared/                          # Code partagé entre domaines
│   │   ├── domain/
│   │   │   ├── base/
│   │   │   │   ├── aggregate-root.ts
│   │   │   │   ├── entity.ts
│   │   │   │   ├── value-object.ts
│   │   │   │   └── domain-event.ts
│   │   │   └── exceptions/
│   │   │       ├── domain.exception.ts
│   │   │       └── validation.exception.ts
│   │   ├── infrastructure/
│   │   │   ├── database/
│   │   │   │   ├── base.repository.ts
│   │   │   │   └── database.module.ts
│   │   │   ├── auth/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   ├── auth.guard.ts
│   │   │   │   └── roles.guard.ts
│   │   │   ├── cache/
│   │   │   │   └── redis.service.ts
│   │   │   └── external/
│   │   │       ├── email/
│   │   │       ├── payment/
│   │   │       └── geolocation/
│   │   └── application/
│   │       ├── dto/
│   │       │   ├── pagination.dto.ts
│   │       │   └── response.dto.ts
│   │       ├── decorators/
│   │       │   ├── roles.decorator.ts
│   │       │   └── current-user.decorator.ts
│   │       └── filters/
│   │           └── http-exception.filter.ts
│   │
│   ├── users/                           # Domaine Utilisateurs
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts
│   │   │   ├── value-objects/
│   │   │   │   ├── email.vo.ts
│   │   │   │   ├── password.vo.ts
│   │   │   │   └── user-profile.vo.ts
│   │   │   ├── repositories/
│   │   │   │   └── user.repository.ts
│   │   │   └── services/
│   │   │       └── user-domain.service.ts
│   │   ├── application/
│   │   │   ├── dto/
│   │   │   │   ├── create-user.dto.ts
│   │   │   │   ├── update-profile.dto.ts
│   │   │   │   └── login.dto.ts
│   │   │   ├── services/
│   │   │   │   ├── auth.service.ts
│   │   │   │   └── user.service.ts
│   │   │   └── commands/
│   │   │       ├── create-user.command.ts
│   │   │       └── update-profile.command.ts
│   │   ├── infrastructure/
│   │   │   ├── repositories/
│   │   │   │   └── user.repository.impl.ts
│   │   │   └── entities/
│   │   │       └── user.schema.ts
│   │   ├── presentation/
│   │   │   └── controllers/
│   │   │       ├── auth.controller.ts
│   │   │       └── user.controller.ts
│   │   └── users.module.ts
│   │
│   ├── events/                          # Domaine Événements
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   ├── event.entity.ts
│   │   │   │   └── participant.entity.ts
│   │   │   ├── value-objects/
│   │   │   │   ├── event-location.vo.ts
│   │   │   │   ├── event-capacity.vo.ts
│   │   │   │   ├── age-range.vo.ts
│   │   │   │   └── event-options.vo.ts
│   │   │   ├── repositories/
│   │   │   │   └── event.repository.ts
│   │   │   └── services/
│   │   │       ├── event-domain.service.ts
│   │   │       └── ranking.service.ts
│   │   ├── application/
│   │   │   ├── dto/
│   │   │   │   ├── create-event.dto.ts
│   │   │   │   ├── update-event.dto.ts
│   │   │   │   ├── event-filters.dto.ts
│   │   │   │   └── join-event.dto.ts
│   │   │   ├── services/
│   │   │   │   ├── event.service.ts
│   │   │   │   ├── discovery.service.ts
│   │   │   │   └── participation.service.ts
│   │   │   └── commands/
│   │   │       ├── create-event.command.ts
│   │   │       └── join-event.command.ts
│   │   ├── infrastructure/
│   │   │   ├── repositories/
│   │   │   │   └── event.repository.impl.ts
│   │   │   └── entities/
│   │   │       ├── event.schema.ts
│   │   │       └── participant.schema.ts
│   │   ├── presentation/
│   │   │   └── controllers/
│   │   │       ├── event.controller.ts
│   │   │       ├── discovery.controller.ts
│   │   │       └── participation.controller.ts
│   │   └── events.module.ts
│   │
│   ├── interactions/                    # Domaine Interactions Sociales
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   ├── comment.entity.ts
│   │   │   │   └── report.entity.ts
│   │   │   ├── value-objects/
│   │   │   │   └── report-reason.vo.ts
│   │   │   ├── repositories/
│   │   │   │   ├── comment.repository.ts
│   │   │   │   └── report.repository.ts
│   │   │   └── services/
│   │   │       └── moderation.service.ts
│   │   ├── application/
│   │   │   ├── dto/
│   │   │   │   ├── create-comment.dto.ts
│   │   │   │   └── create-report.dto.ts
│   │   │   └── services/
│   │   │       ├── comment.service.ts
│   │   │       └── report.service.ts
│   │   ├── infrastructure/
│   │   │   ├── repositories/
│   │   │   │   ├── comment.repository.impl.ts
│   │   │   │   └── report.repository.impl.ts
│   │   │   └── entities/
│   │   │       ├── comment.schema.ts
│   │   │       └── report.schema.ts
│   │   ├── presentation/
│   │   │   └── controllers/
│   │   │       ├── comment.controller.ts
│   │   │       └── report.controller.ts
│   │   └── interactions.module.ts
│   │
│   ├── boost/                           # Domaine Boost & Monétisation
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   ├── boost.entity.ts
│   │   │   │   └── payment.entity.ts
│   │   │   ├── value-objects/
│   │   │   │   ├── boost-plan.vo.ts
│   │   │   │   └── payment-status.vo.ts
│   │   │   ├── repositories/
│   │   │   │   ├── boost.repository.ts
│   │   │   │   └── payment.repository.ts
│   │   │   └── services/
│   │   │       └── boost-domain.service.ts
│   │   ├── application/
│   │   │   ├── dto/
│   │   │   │   ├── create-boost.dto.ts
│   │   │   │   └── payment-webhook.dto.ts
│   │   │   └── services/
│   │   │       ├── boost.service.ts
│   │   │       └── payment.service.ts
│   │   ├── infrastructure/
│   │   │   ├── repositories/
│   │   │   │   ├── boost.repository.impl.ts
│   │   │   │   └── payment.repository.impl.ts
│   │   │   ├── entities/
│   │   │   │   ├── boost.schema.ts
│   │   │   │   └── payment.schema.ts
│   │   │   └── external/
│   │   │       ├── stripe.service.ts
│   │   │       └── paystack.service.ts
│   │   ├── presentation/
│   │   │   └── controllers/
│   │   │       ├── boost.controller.ts
│   │   │       └── payment.controller.ts
│   │   └── boost.module.ts
│   │
│   ├── notifications/                   # Domaine Notifications
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   └── notification.entity.ts
│   │   │   ├── value-objects/
│   │   │   │   └── notification-type.vo.ts
│   │   │   ├── repositories/
│   │   │   │   └── notification.repository.ts
│   │   │   └── services/
│   │   │       └── notification-domain.service.ts
│   │   ├── application/
│   │   │   ├── dto/
│   │   │   │   └── send-notification.dto.ts
│   │   │   └── services/
│   │   │       ├── notification.service.ts
│   │   │       └── email.service.ts
│   │   ├── infrastructure/
│   │   │   ├── repositories/
│   │   │   │   └── notification.repository.impl.ts
│   │   │   ├── entities/
│   │   │   │   └── notification.schema.ts
│   │   │   └── external/
│   │   │       ├── resend.service.ts
│   │   │       └── sendgrid.service.ts
│   │   ├── presentation/
│   │   │   └── controllers/
│   │   │       └── notification.controller.ts
│   │   └── notifications.module.ts
│   │
│   ├── admin/                           # Domaine Administration
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   │   └── admin-action.entity.ts
│   │   │   ├── repositories/
│   │   │   │   └── admin.repository.ts
│   │   │   └── services/
│   │   │       └── admin-domain.service.ts
│   │   ├── application/
│   │   │   ├── dto/
│   │   │   │   ├── moderate-content.dto.ts
│   │   │   │   └── analytics.dto.ts
│   │   │   └── services/
│   │   │       ├── admin.service.ts
│   │   │       ├── moderation.service.ts
│   │   │       └── analytics.service.ts
│   │   ├── infrastructure/
│   │   │   ├── repositories/
│   │   │   │   └── admin.repository.impl.ts
│   │   │   └── entities/
│   │   │       └── admin-action.schema.ts
│   │   ├── presentation/
│   │   │   └── controllers/
│   │   │       ├── admin.controller.ts
│   │   │       ├── moderation.controller.ts
│   │   │       └── analytics.controller.ts
│   │   └── admin.module.ts
│   │
│   ├── geolocation/                     # Domaine Géolocalisation
│   │   ├── domain/
│   │   │   ├── value-objects/
│   │   │   │   ├── coordinates.vo.ts
│   │   │   │   ├── address.vo.ts
│   │   │   │   └── distance.vo.ts
│   │   │   └── services/
│   │   │       └── geolocation-domain.service.ts
│   │   ├── application/
│   │   │   ├── dto/
│   │   │   │   ├── geocode.dto.ts
│   │   │   │   └── nearby-search.dto.ts
│   │   │   └── services/
│   │   │       └── geolocation.service.ts
│   │   ├── infrastructure/
│   │   │   └── external/
│   │   │       ├── nominatim.service.ts
│   │   │       └── ip-geolocation.service.ts
│   │   ├── presentation/
│   │   │   └── controllers/
│   │   │       └── geolocation.controller.ts
│   │   └── geolocation.module.ts
│   │
│   ├── app.module.ts                    # Module principal
│   ├── main.ts                          # Point d'entrée
│   └── config/                          # Configuration
│       ├── database.config.ts
│       ├── auth.config.ts
│       ├── redis.config.ts
│       └── swagger.config.ts
│
├── test/                                # Tests
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── docs/                                # Documentation
│   ├── api/
│   ├── architecture/
│   └── deployment/
│
├── docker/                              # Docker configs
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── docker-compose.dev.yml
│
├── scripts/                             # Scripts utilitaires
│   ├── seed-database.ts
│   └── migrate.ts
│
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── nest-cli.json
└── README.md
```

## 🎯 Principes Architecturaux

### 1. Domain-Driven Design (DDD)
- **Entities**: Objets avec identité unique
- **Value Objects**: Objets immuables sans identité
- **Aggregates**: Groupes d'entités cohérentes
- **Repositories**: Abstraction d'accès aux données
- **Domain Services**: Logique métier complexe

### 2. Clean Architecture
- **Domain Layer**: Logique métier pure
- **Application Layer**: Cas d'usage et orchestration
- **Infrastructure Layer**: Détails techniques
- **Presentation Layer**: Controllers et API

### 3. CQRS Pattern (optionnel)
- Séparation commandes/requêtes
- Optimisation des performances
- Scalabilité

### 4. Dependency Injection
- Inversion de contrôle
- Testabilité
- Flexibilité

## 🔧 Technologies Utilisées

- **Framework**: NestJS + TypeScript
- **Base de données**: PostgreSQL + TypeORM
- **Cache**: Redis
- **Documentation**: Swagger/OpenAPI
- **Tests**: Jest + Supertest
- **Validation**: class-validator
- **Authentification**: JWT + Passport
- **Paiements**: Stripe + Paystack
- **Email**: Resend/SendGrid
- **Géolocalisation**: Nominatim
- **Monitoring**: Winston + Prometheus