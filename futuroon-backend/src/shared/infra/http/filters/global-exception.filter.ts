import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AppErrorDTO } from '../../../api/dtos/app-error.dto';
import { DeveloperObservabilityService } from '../../observability/developer-observability.service';

interface NestErrorResponse {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

@Catch()
@Injectable()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly observability: DeveloperObservabilityService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseObj = exceptionResponse as NestErrorResponse;

        if (responseObj.message) {
          message = responseObj.message;
        }

        if (responseObj.error) {
          error = responseObj.error;
        }
      } else if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      }
    } else {
      console.error(exception);
      if (exception instanceof Error) {
        message = exception.message;
      }
    }

    const errorResponse: AppErrorDTO = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      error: error,
      message: message,
    };

    const flatMessage = Array.isArray(message) ? message.join('; ') : message;

    this.observability.recordError({
      timestamp: errorResponse.timestamp,
      path: request.url,
      method: request.method,
      statusCode: status,
      error,
      message: flatMessage,
    });

    if (status === HttpStatus.TOO_MANY_REQUESTS) {
      this.observability.recordSecurityAlert({
        timestamp: errorResponse.timestamp,
        type: 'RATE_LIMIT',
        path: request.url,
        method: request.method,
        statusCode: status,
        message: flatMessage,
      });
    }

    if (status === HttpStatus.UNAUTHORIZED) {
      this.observability.recordSecurityAlert({
        timestamp: errorResponse.timestamp,
        type: 'AUTH_FAILURE',
        path: request.url,
        method: request.method,
        statusCode: status,
        message: flatMessage,
      });
    }

    if (status === HttpStatus.FORBIDDEN) {
      this.observability.recordSecurityAlert({
        timestamp: errorResponse.timestamp,
        type: 'ACCESS_DENIED',
        path: request.url,
        method: request.method,
        statusCode: status,
        message: flatMessage,
      });
    }

    response.status(status).json(errorResponse);
  }
}
