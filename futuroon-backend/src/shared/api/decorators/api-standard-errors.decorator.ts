import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { AppErrorDTO } from '../dtos/app-error.dto';

export function ApiStandardErrors(statuses?: number[]) {
  const standardResponses: Record<number, MethodDecorator & ClassDecorator> = {
    [HttpStatus.BAD_REQUEST]: ApiResponse({
      status: 400,
      description: 'Erro de validação ou requisição inválida',
      schema: {
        allOf: [{ $ref: getSchemaPath(AppErrorDTO) }],
        example: {
          statusCode: 400,
          error: 'Bad Request',
          message: [
            'Um ou mais campos da requisição são inválidos',
            'Verifique os dados enviados e tente novamente',
          ],
          timestamp: '2026-01-10T17:04:00.000Z',
          path: '/recurso',
        },
      },
    }),

    [HttpStatus.UNAUTHORIZED]: ApiResponse({
      status: 401,
      description: 'Não autorizado',
      schema: {
        allOf: [{ $ref: getSchemaPath(AppErrorDTO) }],
        example: {
          statusCode: 401,
          error: 'Unauthorized',
          message: 'Token de autenticação inválido ou expirado',
          timestamp: '2026-01-10T17:05:00.000Z',
          path: '/recurso-protegido',
        },
      },
    }),

    [HttpStatus.NOT_FOUND]: ApiResponse({
      status: 404,
      description: 'Recurso não encontrado',
      schema: {
        allOf: [{ $ref: getSchemaPath(AppErrorDTO) }],
        example: {
          statusCode: 404,
          error: 'Not Found',
          message: 'Recurso com ID solicitado não foi encontrado',
          timestamp: '2026-01-10T17:05:30.000Z',
          path: '/recurso/123',
        },
      },
    }),

    [HttpStatus.TOO_MANY_REQUESTS]: ApiResponse({
      status: 429,
      description: 'Muitas requisições (Limite excedido)',
      schema: {
        allOf: [{ $ref: getSchemaPath(AppErrorDTO) }],
        example: {
          statusCode: 429,
          error: 'Too Many Requests',
          message:
            'Limite de requisições excedido. Tente novamente em instantes.',
          timestamp: '2026-01-10T17:06:00.000Z',
          path: '/recurso',
        },
      },
    }),

    [HttpStatus.INTERNAL_SERVER_ERROR]: ApiResponse({
      status: 500,
      description: 'Erro interno do servidor',
      schema: {
        allOf: [{ $ref: getSchemaPath(AppErrorDTO) }],
        example: {
          statusCode: 500,
          error: 'Internal Server Error',
          message: 'Ocorreu um erro inesperado ao processar a requisição',
          timestamp: '2026-01-10T17:07:00.000Z',
          path: '/recurso',
        },
      },
    }),
  };

  const selectedDecorators: (MethodDecorator & ClassDecorator)[] = [];

  if (statuses && statuses.length > 0) {
    statuses.forEach((status) => {
      // O TypeScript agora sabe que standardResponses aceita indexação por número
      if (standardResponses[status]) {
        selectedDecorators.push(standardResponses[status]);
      }
    });
  } else {
    // Espalha todos os valores
    selectedDecorators.push(...Object.values(standardResponses));
  }

  return applyDecorators(ApiExtraModels(AppErrorDTO), ...selectedDecorators);
}
