import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import request from 'supertest';

import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';
import { DeveloperController } from '../../src/modules/developer/api/developer.controller';
import { BootstrapAdminService } from '../../src/modules/developer/core/application/bootstrap-admin.service';
import { GetSystemInfoService } from '../../src/modules/developer/core/application/get-system-info.service';
import { GetDeveloperHealthService } from '../../src/modules/developer/core/application/get-developer-health.service';
import { ListDeveloperErrorsService } from '../../src/modules/developer/core/application/list-developer-errors.service';
import { ListSecurityAlertsService } from '../../src/modules/developer/core/application/list-security-alerts.service';

describe('DeveloperController (E2E)', () => {
  let app: INestApplication;

  const mockBootstrapAdminService = {
    execute: jest.fn(),
  };

  const mockGetSystemInfoService = {
    execute: jest.fn(),
  };

  const mockGetDeveloperHealthService = {
    execute: jest.fn(),
  };

  const mockListDeveloperErrorsService = {
    execute: jest.fn(),
  };

  const mockListSecurityAlertsService = {
    execute: jest.fn(),
  };

  const mockTransactionManager = {
    run: jest.fn(async (callback: () => Promise<unknown>) => callback()),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [DeveloperController],
      providers: [
        { provide: BootstrapAdminService, useValue: mockBootstrapAdminService },
        { provide: GetSystemInfoService, useValue: mockGetSystemInfoService },
        {
          provide: GetDeveloperHealthService,
          useValue: mockGetDeveloperHealthService,
        },
        {
          provide: ListDeveloperErrorsService,
          useValue: mockListDeveloperErrorsService,
        },
        {
          provide: ListSecurityAlertsService,
          useValue: mockListSecurityAlertsService,
        },
        { provide: ITransactionManager, useValue: mockTransactionManager },
      ],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('GET /developer/system deve retornar informações do sistema', async () => {
    mockGetSystemInfoService.execute.mockReturnValue({
      timestamp: '2026-02-18T10:00:00.000Z',
      uptimeSeconds: 123,
      environment: 'test',
      version: '0.0.1',
      nodeVersion: 'v20.17.0',
      pid: 12345,
    });

    const response = await request(app.getHttpServer())
      .get('/developer/system')
      .expect(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        environment: 'test',
        nodeVersion: 'v20.17.0',
      }),
    );
  });

  it('GET /developer/health deve retornar resumo de saúde', async () => {
    mockGetDeveloperHealthService.execute.mockResolvedValue({
      status: 'ok',
      database: 'up',
      timestamp: '2026-02-18T10:00:00.000Z',
      uptimeSeconds: 123,
      environment: 'test',
      version: '0.0.1',
    });

    const response = await request(app.getHttpServer())
      .get('/developer/health')
      .expect(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        status: 'ok',
        database: 'up',
      }),
    );
  });

  it('POST /developer/bootstrap-admin deve criar admin bootstrap', async () => {
    mockBootstrapAdminService.execute.mockResolvedValue({
      userId: 'user-uuid',
      email: 'admin@futuroon.org',
      temporaryPassword: 'temp123456',
      message: 'Administrador bootstrap criado com sucesso.',
    });

    const response = await request(app.getHttpServer())
      .post('/developer/bootstrap-admin')
      .send({
        email: 'admin@futuroon.org',
        name: 'Admin Bootstrap',
      })
      .expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        email: 'admin@futuroon.org',
        temporaryPassword: 'temp123456',
      }),
    );

    expect(mockTransactionManager.run).toHaveBeenCalled();
    expect(mockBootstrapAdminService.execute).toHaveBeenCalledWith({
      email: 'admin@futuroon.org',
      name: 'Admin Bootstrap',
      socialName: undefined,
    });
  });

  it('GET /developer/errors deve retornar lista de erros sanitizados', async () => {
    mockListDeveloperErrorsService.execute.mockReturnValue({
      items: [
        {
          timestamp: '2026-02-18T10:00:00.000Z',
          path: '/auth/login',
          method: 'POST',
          statusCode: 401,
          error: 'Unauthorized',
          message: 'Credenciais inválidas',
        },
      ],
      total: 1,
      limit: 50,
      offset: 0,
    });

    const response = await request(app.getHttpServer())
      .get('/developer/errors')
      .expect(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        total: 1,
        limit: 50,
        offset: 0,
      }),
    );
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0]).toEqual(
      expect.objectContaining({
        path: '/auth/login',
        statusCode: 401,
      }),
    );

    expect(mockListDeveloperErrorsService.execute).toHaveBeenCalledWith(
      undefined,
      undefined,
      { statusCode: undefined },
    );
  });

  it('GET /developer/errors com paginação deve repassar limit/offset', async () => {
    mockListDeveloperErrorsService.execute.mockReturnValue({
      items: [],
      total: 0,
      limit: 10,
      offset: 5,
    });

    await request(app.getHttpServer())
      .get('/developer/errors?limit=10&offset=5')
      .expect(200);

    expect(mockListDeveloperErrorsService.execute).toHaveBeenCalledWith(10, 5, {
      statusCode: undefined,
    });
  });

  it('GET /developer/errors com filtro de statusCode deve repassar filtro', async () => {
    mockListDeveloperErrorsService.execute.mockReturnValue({
      items: [],
      total: 0,
      limit: 50,
      offset: 0,
    });

    await request(app.getHttpServer())
      .get('/developer/errors?statusCode=500')
      .expect(200);

    expect(mockListDeveloperErrorsService.execute).toHaveBeenCalledWith(
      undefined,
      undefined,
      { statusCode: 500 },
    );
  });

  it('GET /developer/security/alerts deve retornar alertas de segurança', async () => {
    mockListSecurityAlertsService.execute.mockReturnValue({
      items: [
        {
          timestamp: '2026-02-18T10:00:00.000Z',
          type: 'RATE_LIMIT',
          path: '/auth/login',
          method: 'POST',
          statusCode: 429,
          message: 'Too Many Requests',
        },
      ],
      total: 1,
      limit: 50,
      offset: 0,
    });

    const response = await request(app.getHttpServer())
      .get('/developer/security/alerts')
      .expect(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        total: 1,
        limit: 50,
        offset: 0,
      }),
    );
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0]).toEqual(
      expect.objectContaining({
        type: 'RATE_LIMIT',
        statusCode: 429,
      }),
    );

    expect(mockListSecurityAlertsService.execute).toHaveBeenCalledWith(
      undefined,
      undefined,
      { statusCode: undefined, type: undefined },
    );
  });

  it('GET /developer/security/alerts com paginação deve repassar limit/offset', async () => {
    mockListSecurityAlertsService.execute.mockReturnValue({
      items: [],
      total: 0,
      limit: 15,
      offset: 2,
    });

    await request(app.getHttpServer())
      .get('/developer/security/alerts?limit=15&offset=2')
      .expect(200);

    expect(mockListSecurityAlertsService.execute).toHaveBeenCalledWith(15, 2, {
      statusCode: undefined,
      type: undefined,
    });
  });

  it('GET /developer/security/alerts com filtros deve repassar statusCode e type', async () => {
    mockListSecurityAlertsService.execute.mockReturnValue({
      items: [],
      total: 0,
      limit: 50,
      offset: 0,
    });

    await request(app.getHttpServer())
      .get('/developer/security/alerts?statusCode=429&type=RATE_LIMIT')
      .expect(200);

    expect(mockListSecurityAlertsService.execute).toHaveBeenCalledWith(
      undefined,
      undefined,
      { statusCode: 429, type: 'RATE_LIMIT' },
    );
  });
});
