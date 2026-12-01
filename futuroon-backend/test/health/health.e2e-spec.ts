import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { HealthModule } from '../../src/modules/health/infra/health.module';
import { CheckHealthService } from '../../src/modules/health/core/application/check-health.service';
import { JwtAuthGuard } from '../../src/shared/api/guards/jwt-auth.guard';

describe('Health (E2E)', () => {
  let app: INestApplication;
  const jwtAuthGuardMock = {
    canActivate: jest.fn().mockReturnValue(true),
  };

  const checkHealthServiceMock = {
    executeSummary: jest.fn().mockResolvedValue({
      status: 'ok',
      database: 'up',
      timestamp: '2026-01-10T17:04:00.000Z',
      uptimeSeconds: 100,
      environment: 'test',
      version: '0.0.1',
    }),
    executeLive: jest.fn().mockResolvedValue({
      status: 'ok',
      timestamp: '2026-01-10T17:04:00.000Z',
      uptimeSeconds: 100,
      environment: 'test',
      version: '0.0.1',
    }),
    executeReady: jest.fn().mockResolvedValue({
      status: 'ok',
      timestamp: '2026-01-10T17:04:00.000Z',
      uptimeSeconds: 100,
      environment: 'test',
      version: '0.0.1',
      checks: {
        app: {
          status: 'up',
        },
        database: {
          status: 'up',
          latencyMs: 4.2,
        },
      },
    }),
  };

  beforeAll(async () => {
    const moduleBuilder = Test.createTestingModule({
      imports: [HealthModule],
    });

    const moduleFixture: TestingModule = await moduleBuilder
      .overrideProvider(CheckHealthService)
      .useValue(checkHealthServiceMock)
      .overrideGuard(JwtAuthGuard)
      .useValue(jwtAuthGuardMock)
      .compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/GET health', async () => {
    const httpServer = app.getHttpServer() as Server;

    return request(httpServer)
      .get('/health')
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('status', 'ok');
        expect(res.body).toHaveProperty('database', 'up');
        expect(res.body).toHaveProperty('timestamp');
        expect(res.body).toHaveProperty('uptimeSeconds');
      });
  });

  it('/GET health/live', async () => {
    const httpServer = app.getHttpServer() as Server;

    return request(httpServer)
      .get('/health/live')
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('status', 'ok');
        expect(res.body).toHaveProperty('timestamp');
        expect(res.body).toHaveProperty('uptimeSeconds');
      });
  });

  it('/GET health/ready', async () => {
    const httpServer = app.getHttpServer() as Server;

    return request(httpServer)
      .get('/health/ready')
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('status', 'ok');
        expect(res.body).toHaveProperty('checks');
        expect(res.body.checks.app).toHaveProperty('status', 'up');
        expect(res.body.checks.database).toHaveProperty('status', 'up');
      });
  });

  it('/GET health/ready deve retornar 401 sem autenticação', async () => {
    jwtAuthGuardMock.canActivate.mockImplementationOnce(() => {
      throw new UnauthorizedException();
    });

    const httpServer = app.getHttpServer() as Server;

    return request(httpServer).get('/health/ready').expect(401);
  });

  it('/GET health/ready deve retornar 503 quando status for degraded', async () => {
    checkHealthServiceMock.executeReady.mockResolvedValueOnce({
      status: 'degraded',
      timestamp: '2026-01-10T17:04:00.000Z',
      uptimeSeconds: 100,
      environment: 'test',
      version: '0.0.1',
      checks: {
        app: {
          status: 'up',
        },
        database: {
          status: 'down',
          latencyMs: 2000,
          error: 'Timeout na conexão com o banco de dados',
        },
      },
    });

    const httpServer = app.getHttpServer() as Server;

    return request(httpServer)
      .get('/health/ready')
      .expect(503)
      .expect((res) => {
        expect(res.body).toHaveProperty('status', 'degraded');
        expect(res.body.checks.database).toHaveProperty('status', 'down');
      });
  });

  it('/GET health deve retornar 503 quando summary for degraded', async () => {
    checkHealthServiceMock.executeSummary.mockResolvedValueOnce({
      status: 'degraded',
      database: 'down',
      timestamp: '2026-01-10T17:04:00.000Z',
      uptimeSeconds: 100,
      environment: 'test',
      version: '0.0.1',
    });

    const httpServer = app.getHttpServer() as Server;

    return request(httpServer)
      .get('/health')
      .expect(503)
      .expect((res) => {
        expect(res.body).toHaveProperty('status', 'degraded');
        expect(res.body).toHaveProperty('database', 'down');
      });
  });
});
