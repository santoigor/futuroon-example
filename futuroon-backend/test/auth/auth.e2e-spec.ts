import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, CanActivate } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import request from 'supertest';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';

import { AuthController } from '../../src/modules/auth/api/auth.controller';
import { LoginService } from '../../src/modules/auth/core/application/login.service';
import { User } from '../../src/modules/users/core/domain/user.entity';
import { LogoutService } from '../../src/modules/auth/core/application/logout.service';
import { ListUserSessionsService } from '../../src/modules/auth/core/application/list-user-sessions.service';
import { RevokeUserSessionService } from '../../src/modules/auth/core/application/revoke-user-session.service';
import { FindUserByEmailService } from '../../src/modules/users/core/application/find-user-by-email.service';
import { GetSessionFromAccessTokenService } from '../../src/modules/auth/core/application/get-session-from-access-token.service';
import { RedefinePasswordService } from '../../src/modules/auth/core/application/redefine-password.service';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';

// Interfaces/Ports (para usar como Token de Injeção)
import { IUserRepository } from '../../src/modules/users/core/ports/user-repository.port';
import { ISessionRepository } from '../../src/modules/auth/core/ports/session-repository.port';

import { Session } from '../../src/modules/auth/core/domain/session.entity';

jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
}));

describe('Auth Controller (E2E)', () => {
  let app: INestApplication;
  let userRepoMock: jest.Mocked<IUserRepository>;
  let sessionRepoMock: jest.Mocked<ISessionRepository>;

  beforeAll(async () => {
    const mockUserRepo = { findByEmail: jest.fn() };
    const mockSessionRepo = {
      create: jest.fn().mockImplementation((session: any) => {
        session.id = 'generated-session-id';

        return Promise.resolve(session);
      }),
      deleteById: jest.fn(),
      deleteByRefreshToken: jest.fn(),
      findAllByUserId: jest.fn(),
      findById: jest.fn(),
    };

    const mockGetSessionFromAccessTokenService = {
      execute: jest.fn().mockResolvedValue(null),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      // 🚀 ESTRATÉGIA LOOKUP: Não importamos AuthModule. Montamos manualmente.
      controllers: [AuthController],
      providers: [
        LoginService, // Usamos o Service REAL para testar a lógica
        LogoutService,
        ListUserSessionsService,
        RevokeUserSessionService,

        // Mock do UserRepository (Fornecemos a string como token)
        { provide: 'IUserRepository', useValue: mockUserRepo },
        // Mock do FindUserByEmailService usado pelo controller
        {
          provide: FindUserByEmailService,
          useValue: {
            execute: jest
              .fn()
              .mockImplementation((email) => mockUserRepo.findByEmail(email)),
          },
        },

        // Mock do SessionRepository
        { provide: ISessionRepository, useValue: mockSessionRepo },

        // Mock do JwtService (Simples, para gerar token)
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn().mockResolvedValue('fake_token_jwt'),
            sign: jest.fn().mockReturnValue('fake_token_jwt'),
          },
        },

        // Mock do GetSessionFromAccessTokenService
        {
          provide: GetSessionFromAccessTokenService,
          useValue: mockGetSessionFromAccessTokenService,
        },

        // Mock do ConfigService
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key) => {
              if (key === 'JWT_SECRET') return 'secret';
              if (key === 'JWT_EXPIRATION') return '1h';
              return null;
            }),
          },
        },
        // Mock do RedefinePasswordService
        {
          provide: RedefinePasswordService,
          useValue: { execute: jest.fn() },
        },
        {
          provide: ITransactionManager,
          useValue: {
            run: jest.fn(async (callback: () => Promise<unknown>) =>
              callback(),
            ),
          },
        },
      ],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue({
        canActivate: (context: {
          switchToHttp: () => { getRequest: () => any };
        }) => {
          const req = context.switchToHttp().getRequest();

          req.user = {
            sessionId: '550e8400-e29b-41d4-a716-446655440000',
            id: 'user-id-123',
          };
          return true;
        },
      })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    // Bypass authentication for tests: register a permissive global guard
    app.useGlobalGuards(
      new (class implements CanActivate {
        canActivate(): boolean {
          return true;
        }
      })(),
    );
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        stopAtFirstError: true,
      }),
    );
    await app.init();

    userRepoMock = mockUserRepo as unknown as jest.Mocked<IUserRepository>;
    sessionRepoMock =
      mockSessionRepo as unknown as jest.Mocked<ISessionRepository>;
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /auth/login', () => {
    const loginPayload = {
      email: 'admin@futuroon.org',
      password: 'password123',
    };

    const mockUser = new User({
      id: 'user-uuid-123',
      email: loginPayload.email,
      name: 'Admin User',
      socialName: 'Admin Social',
      passwordHash: 'hashed_password_valid',
      isActive: true,
      mustChangePassword: false,
    });

    it('should login successfully and return tokens (200)', async () => {
      userRepoMock.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const server = app.getHttpServer(); // Removido cast desnecessário
      const response = await request(server)
        .post('/auth/login')
        .send(loginPayload)
        .expect(200);

      expect(response.body).toEqual({
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
        user: {
          id: mockUser.id,
          name: mockUser.name,
          socialName: mockUser.socialName,
          email: mockUser.email,
          mustChangePassword: mockUser.mustChangePassword,
          roles: expect.any(Array), // Agora retornamos lista de roles
        },
      });

      expect(sessionRepoMock.create).toHaveBeenCalledTimes(1);
    });

    it('should return 401 if user does not exist', async () => {
      userRepoMock.findByEmail.mockResolvedValue(null);
      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginPayload)
        .expect(401);
    });

    it('should return 401 if password is wrong', async () => {
      userRepoMock.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);
      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginPayload)
        .expect(401);
    });

    it('should return 400 on invalid input', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'bad', password: '123' })
        .expect(400);
    });
  });

  describe('POST /auth/logout', () => {
    it('should logout successfully and call deleteById (200)', async () => {
      const server = app.getHttpServer();

      sessionRepoMock.findById.mockResolvedValueOnce({
        id: '550e8400-e29b-41d4-a716-446655440000',
      } as Session);
      sessionRepoMock.findById.mockResolvedValueOnce(null);

      // O Guard mockado vai injetar o sessionId atual
      await request(server)
        .post('/auth/logout')
        .auth('fake', { type: 'bearer' })
        .expect(200);

      expect(sessionRepoMock.deleteById).toHaveBeenCalledWith(
        '550e8400-e29b-41d4-a716-446655440000',
      );
      expect(sessionRepoMock.findById).toHaveBeenCalledTimes(2);
    });
  });
  describe('GET /auth/sessions', () => {
    it('should list active sessions with device info (200)', async () => {
      const sessions = [
        new Session({
          id: '550e8400-e29b-41d4-a716-446655440000',
          userId: 'user-id-123',
          refreshToken: 'rt-1',
          ipAddress: '10.0.0.1',
          userAgent:
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36',
          expiresAt: new Date('2030-01-01T00:00:00Z'),
          createdAt: new Date('2026-02-01T00:00:00Z'),
        }),
        new Session({
          id: '550e8400-e29b-41d4-a716-446655440001',
          userId: 'user-id-123',
          refreshToken: 'rt-2',
          ipAddress: '10.0.0.2',
          userAgent:
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
          expiresAt: new Date('2030-01-01T00:00:00Z'),
          createdAt: new Date('2026-02-02T00:00:00Z'),
        }),
      ];

      sessionRepoMock.findAllByUserId.mockResolvedValue(sessions);

      const response = await request(app.getHttpServer())
        .get('/auth/sessions')
        .auth('fake', { type: 'bearer' })
        .expect(200);

      expect(response.body.data).toHaveLength(2);

      const oldest = response.body.data.find(
        (item: { id: string }) =>
          item.id === '550e8400-e29b-41d4-a716-446655440000',
      );
      const newer = response.body.data.find(
        (item: { id: string }) =>
          item.id === '550e8400-e29b-41d4-a716-446655440001',
      );

      expect(oldest).toMatchObject({
        id: '550e8400-e29b-41d4-a716-446655440000',
        ipAddress: '10.0.0.1',
        device: 'Windows',
        browser: 'Chrome',
        isCurrent: true,
        isOldest: true,
        canTerminate: false,
      });
      expect(newer).toMatchObject({
        id: '550e8400-e29b-41d4-a716-446655440001',
        ipAddress: '10.0.0.2',
        browser: 'Safari',
        isCurrent: false,
        isOldest: false,
        canTerminate: true,
      });
      expect(typeof newer.device).toBe('string');
    });
  });

  describe('DELETE /auth/sessions/:sessionId', () => {
    it('should terminate another session when current is oldest (200)', async () => {
      const sessions = [
        new Session({
          id: '550e8400-e29b-41d4-a716-446655440000',
          userId: 'user-id-123',
          refreshToken: 'rt-1',
          expiresAt: new Date('2030-01-01T00:00:00Z'),
          createdAt: new Date('2026-02-01T00:00:00Z'),
        }),
        new Session({
          id: '550e8400-e29b-41d4-a716-446655440001',
          userId: 'user-id-123',
          refreshToken: 'rt-2',
          expiresAt: new Date('2030-01-01T00:00:00Z'),
          createdAt: new Date('2026-02-02T00:00:00Z'),
        }),
      ];

      sessionRepoMock.findAllByUserId.mockResolvedValue(sessions);

      await request(app.getHttpServer())
        .delete('/auth/sessions/550e8400-e29b-41d4-a716-446655440001')
        .auth('fake', { type: 'bearer' })
        .expect(200);

      expect(sessionRepoMock.deleteById).toHaveBeenCalledWith(
        '550e8400-e29b-41d4-a716-446655440001',
      );
    });

    it('should return 403 when current session is not oldest', async () => {
      const sessions = [
        new Session({
          id: '550e8400-e29b-41d4-a716-446655440002',
          userId: 'user-id-123',
          refreshToken: 'rt-1',
          expiresAt: new Date('2030-01-01T00:00:00Z'),
          createdAt: new Date('2026-02-01T00:00:00Z'),
        }),
        new Session({
          id: '550e8400-e29b-41d4-a716-446655440000',
          userId: 'user-id-123',
          refreshToken: 'rt-2',
          expiresAt: new Date('2030-01-01T00:00:00Z'),
          createdAt: new Date('2026-02-02T00:00:00Z'),
        }),
      ];

      sessionRepoMock.findAllByUserId.mockResolvedValue(sessions);

      await request(app.getHttpServer())
        .delete('/auth/sessions/550e8400-e29b-41d4-a716-446655440002')
        .auth('fake', { type: 'bearer' })
        .expect(403);
    });
  });
  describe('POST /auth/redefine-password', () => {
    it('should redefine password successfully (200)', async () => {
      const mockService = app.get<RedefinePasswordService>(
        RedefinePasswordService,
      ) as unknown as { execute: jest.Mock };

      mockService.execute.mockResolvedValue(undefined);
      const payload = { newPassword: 'SenhaForte123' };
      const response = await request(app.getHttpServer())
        .post('/auth/redefine-password')
        .send(payload)
        .expect(200);
      expect(response.body).toEqual({
        message: 'Senha redefinida com sucesso.',
      });

      expect(mockService.execute).toHaveBeenCalledWith({
        userId: 'user-id-123',
        newPassword: payload.newPassword,
      });
    });
  });
});
