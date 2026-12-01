import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { env } from './env';
import { timingSafeEqual } from 'crypto';
import type { NextFunction, Request, Response } from 'express';

import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { ValidationError } from 'class-validator';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());

  const allowedOrigins = env.ALLOWED_ORIGINS.split(',').map((origin) =>
    origin.trim(),
  );

  app.enableCors({
    origin: allowedOrigins,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: true,

      exceptionFactory: (errors: ValidationError[]) => {
        const messages = errors.map((error) => {
          return Object.values(error.constraints ?? {})[0];
        });

        return new BadRequestException({
          message: messages,
          error: 'Bad Request',
          statusCode: 400,
        });
      },
    }),
  );

  const apiKeyMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    if (env.NODE_ENV === 'development') {
      return next();
    }

    if (req.method === 'OPTIONS') {
      return next();
    }

    if (req.path === '/health' || req.path === '/health/live') {
      return next();
    }

    const rawHeader = req.headers['x-api-key'];
    const providedApiKey: string | undefined = Array.isArray(rawHeader)
      ? rawHeader[0]
      : rawHeader;

    if (!providedApiKey || !isValidApiKey(providedApiKey, env.API_KEY!)) {
      return res.status(401).json({
        statusCode: 401,
        error: 'Unauthorized',
        message:
          'Acesso negado: Você não tem permissão para acessar este recurso.',
      });
    }

    return next();
  };

  app.use(apiKeyMiddleware);

  const config = new DocumentBuilder()
    .setTitle('FuturoOn API')
    .setDescription('Documentação da API do FuturoOn')
    .setVersion('1.0')
    .addApiKey(
      {
        type: 'apiKey',
        in: 'header',
        name: 'x-api-key',
        description: 'Chave da API para acesso às rotas protegidas',
      },
      'x-api-key',
    )
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'Authorization',
      description: 'Enter JWT token',
      in: 'header',
    })
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(env.PORT);
}

function isValidApiKey(
  providedApiKey: string,
  expectedApiKey: string,
): boolean {
  const providedBuffer = Buffer.from(providedApiKey, 'utf8');
  const expectedBuffer = Buffer.from(expectedApiKey, 'utf8');

  if (providedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(providedBuffer, expectedBuffer);
}

bootstrap().catch((err) => {
  console.error('Erro fatal ao iniciar a aplicação:', err);
  process.exit(1);
});
