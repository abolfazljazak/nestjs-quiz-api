import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  statusCode: number;
  message?: string;
  data?: T;
  timestamp: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    return next.handle().pipe(
      map((data) => {
        const statusCode = response.statusCode || 200;

        if (request.method === 'DELETE' && statusCode === 204) {
          return undefined;
        }

        if (data === null || data === undefined) {
          if (request.method === 'DELETE' && statusCode === 204) {
            return undefined;
          }
          if (request.method === 'DELETE') {
            return {
              statusCode,
              message: 'Deleted successfully',
              timestamp: new Date().toISOString(),
            };
          }
          return {
            statusCode,
            message: 'Success',
            timestamp: new Date().toISOString(),
          };
        }

        if (data && typeof data === 'object' && 'statusCode' in data) {
          return {
            ...data,
            timestamp: new Date().toISOString(),
          };
        }

        if (data && typeof data === 'object' && 'message' in data && 'result' in data) {
          return {
            statusCode,
            ...data,
            timestamp: new Date().toISOString(),
          };
        }

        if (data && typeof data === 'object' && 'message' in data && 'hintText' in data) {
          return {
            statusCode,
            ...data,
            timestamp: new Date().toISOString(),
          };
        }

        if (request.method === 'GET') {
          return {
            statusCode,
            message: 'Success',
            data,
            timestamp: new Date().toISOString(),
          };
        }

        if (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH') {
          return {
            statusCode,
            message: 'Success',
            data,
            timestamp: new Date().toISOString(),
          };
        }

        if (request.method === 'DELETE') {
          return {
            statusCode,
            message: 'Deleted successfully',
            timestamp: new Date().toISOString(),
          };
        }

        return {
          statusCode,
          message: 'Success',
          data,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}

