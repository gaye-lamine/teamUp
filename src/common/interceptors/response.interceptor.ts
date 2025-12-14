import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Request } from 'express';

export interface ApiResponse<T> {
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    const request = context.switchToHttp().getRequest<Request>();
    const statusCode = context.switchToHttp().getResponse().statusCode;

    return next.handle().pipe(
      map((data) => {
        // Si la réponse contient déjà une structure de pagination
        if (data && typeof data === 'object' && 'total' in data && 'page' in data) {
          const { total, page, totalPages, ...responseData } = data;
          return {
            statusCode,
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
            data: responseData,
            meta: {
              page,
              limit: Math.ceil(total / totalPages) || 20,
              total,
              totalPages,
            },
          };
        }

        // Réponse standard
        return {
          statusCode,
          timestamp: new Date().toISOString(),
          path: request.url,
          method: request.method,
          data,
        };
      }),
    );
  }
}