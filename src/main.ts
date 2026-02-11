import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // CORS
  // CORS
  app.enableCors({
    origin: true, // Allow all origins for development
    credentials: true,
  });

  // Servir les fichiers statiques
  // @ts-ignore
  app.useStaticAssets(require('path').join(__dirname, '..', '..', 'public'));

  // Validation globale
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Filtres et intercepteurs globaux
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());

  // Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('TeamUp API')
    .setDescription(`
# TeamUp API Documentation

API REST pour la plateforme TeamUp - Événements locaux dans les villes pilotes.

## Villes supportées
- **Paris** (France) - Rayon 10km
- **Dakar** (Sénégal) - Rayon 10km  
- **Nice** (France) - Rayon 20km
- **Grasse** (France) - Rayon 20km

## Authentification
Utilisez un token JWT Bearer dans l'en-tête Authorization :
\`\`\`
Authorization: Bearer <votre-token-jwt>
\`\`\`

## Codes d'erreur standardisés
- **400** - Bad Request : Données invalides
- **401** - Unauthorized : Token manquant ou invalide
- **403** - Forbidden : Accès refusé
- **404** - Not Found : Ressource non trouvée
- **409** - Conflict : Conflit (ex: email déjà utilisé)
- **429** - Too Many Requests : Rate limit dépassé
- **500** - Internal Server Error : Erreur serveur

## Rate Limiting
- **100 requêtes par minute** par IP
- Les limites sont réinitialisées chaque minute

## Pagination
Les endpoints de liste supportent la pagination :
- \`page\` : Numéro de page (défaut: 1)
- \`limit\` : Éléments par page (défaut: 20, max: 100)
    `)
    .setVersion('1.0.0')
    .setContact('TeamUp Support', 'https://teamup.com', 'support@teamup.com')
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addServer('http://localhost:3001', 'Développement local (Docker)')
    .addServer('http://localhost:3001', 'Développement local')
    .addServer('https://api.teamup.com', 'Production')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Token JWT obtenu via /auth/login ou /auth/register',
        in: 'header',
      },
      'JWT-auth'
    )
    .addTag('Authentification', 'Inscription, connexion, gestion de profil')
    .addTag('Événements', 'Création, découverte et gestion d\'événements')
    .addTag('Participants', 'Inscription et gestion des participants')
    .addTag('Commentaires', 'Commentaires publics sur les événements')
    .addTag('Géolocalisation', 'Détection et gestion de la localisation')
    .addTag('Signalements', 'Signalement de contenu inapproprié')
    .addTag('Administration', 'Outils de modération et statistiques')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'TeamUp API Documentation',
    customfavIcon: '/favicon.ico',
    customCss: `
      .swagger-ui .topbar { display: none }
      .swagger-ui .info .title { color: #4F46E5 }
    `,
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      filter: true,
      showExtensions: true,
      showCommonExtensions: true,
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`🚀 TeamUp API démarrée sur http://localhost:3001`);
  console.log(`📚 Documentation Swagger : http://localhost:3001/api/docs`);
}

bootstrap();