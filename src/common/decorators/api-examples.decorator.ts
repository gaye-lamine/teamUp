import { applyDecorators } from '@nestjs/common';
import { ApiResponse, ApiOperation } from '@nestjs/swagger';

// Exemples de réponses d'erreur standardisées
export const ApiErrorResponses = () => {
  return applyDecorators(
    ApiResponse({
      status: 400,
      description: 'Données invalides',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 400 },
          timestamp: { type: 'string', example: '2024-01-15T10:30:00.000Z' },
          path: { type: 'string', example: '/api/v1/events' },
          method: { type: 'string', example: 'POST' },
          error: { type: 'string', example: 'Bad Request' },
          message: { 
            oneOf: [
              { type: 'string', example: 'Données invalides' },
              { 
                type: 'array', 
                items: { type: 'string' },
                example: ['Le titre est requis', 'La date doit être dans le futur']
              }
            ]
          }
        }
      }
    }),
    ApiResponse({
      status: 401,
      description: 'Token manquant ou invalide',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 401 },
          timestamp: { type: 'string', example: '2024-01-15T10:30:00.000Z' },
          path: { type: 'string', example: '/api/v1/events' },
          method: { type: 'string', example: 'POST' },
          error: { type: 'string', example: 'Unauthorized' },
          message: { type: 'string', example: 'Token JWT manquant ou invalide' }
        }
      }
    }),
    ApiResponse({
      status: 403,
      description: 'Accès refusé',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 403 },
          timestamp: { type: 'string', example: '2024-01-15T10:30:00.000Z' },
          path: { type: 'string', example: '/api/v1/admin/stats' },
          method: { type: 'string', example: 'GET' },
          error: { type: 'string', example: 'Forbidden' },
          message: { type: 'string', example: 'Accès réservé aux administrateurs' }
        }
      }
    }),
    ApiResponse({
      status: 404,
      description: 'Ressource non trouvée',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 404 },
          timestamp: { type: 'string', example: '2024-01-15T10:30:00.000Z' },
          path: { type: 'string', example: '/api/v1/events/123' },
          method: { type: 'string', example: 'GET' },
          error: { type: 'string', example: 'Not Found' },
          message: { type: 'string', example: 'Événement non trouvé' }
        }
      }
    }),
    ApiResponse({
      status: 429,
      description: 'Rate limit dépassé',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 429 },
          timestamp: { type: 'string', example: '2024-01-15T10:30:00.000Z' },
          path: { type: 'string', example: '/api/v1/events' },
          method: { type: 'string', example: 'POST' },
          error: { type: 'string', example: 'Too Many Requests' },
          message: { type: 'string', example: 'Trop de requêtes. Limite: 100 par minute.' }
        }
      }
    }),
    ApiResponse({
      status: 500,
      description: 'Erreur serveur interne',
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 500 },
          timestamp: { type: 'string', example: '2024-01-15T10:30:00.000Z' },
          path: { type: 'string', example: '/api/v1/events' },
          method: { type: 'string', example: 'POST' },
          error: { type: 'string', example: 'Internal Server Error' },
          message: { type: 'string', example: 'Une erreur interne est survenue' }
        }
      }
    })
  );
};

// Décorateur pour les réponses paginées
export const ApiPaginatedResponse = (dataType: any, description: string) => {
  return applyDecorators(
    ApiResponse({
      status: 200,
      description,
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 200 },
          timestamp: { type: 'string', example: '2024-01-15T10:30:00.000Z' },
          path: { type: 'string', example: '/api/v1/events' },
          method: { type: 'string', example: 'GET' },
          data: {
            type: 'object',
            properties: {
              items: {
                type: 'array',
                items: { $ref: `#/components/schemas/${dataType.name}` }
              }
            }
          },
          meta: {
            type: 'object',
            properties: {
              page: { type: 'number', example: 1 },
              limit: { type: 'number', example: 20 },
              total: { type: 'number', example: 150 },
              totalPages: { type: 'number', example: 8 }
            }
          }
        }
      }
    })
  );
};

// Décorateur pour les opérations CRUD complètes
export const ApiCrudOperation = (operation: string, entity: string, examples?: any) => {
  const operations = {
    create: `Créer un nouveau ${entity}`,
    findAll: `Lister tous les ${entity}s`,
    findOne: `Récupérer un ${entity} spécifique`,
    update: `Mettre à jour un ${entity}`,
    delete: `Supprimer un ${entity}`,
  };

  return applyDecorators(
    ApiOperation({ 
      summary: operations[operation] || `Opération sur ${entity}`,
      description: examples?.description || `${operations[operation]} avec validation complète des données.`
    })
  );
};