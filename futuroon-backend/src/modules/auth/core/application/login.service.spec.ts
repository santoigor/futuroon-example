import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginService } from './login.service';
import { User } from '../../../users/core/domain/user.entity';
import { ISessionRepository } from '../ports/session-repository.port';
import { Session } from '../domain/session.entity';
import * as bcrypt from 'bcryptjs';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
}));

describe('LoginService', () => {
  let service: LoginService;
  let sessionRepo: jest.Mocked<ISessionRepository>;
  let jwtService: jest.Mocked<JwtService>;
  const previousRefreshExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN;

  const mockSessionRepository = {
    create: jest.fn().mockImplementation((session: Session) => {
      // Simulate DB generating ID if not present
      if (!session.id) {
        session.id = 'generated-session-id';
      }
      return Promise.resolve(session);
    }),
    deleteById: jest.fn(),
    deleteByRefreshToken: jest.fn(),
    findAllByUserId: jest.fn(),
    findByUserId: jest.fn(),
    findByUserIdAndIpAndUserAgent: jest.fn(),
    findById: jest.fn(),
  };

  const mockJwtService = {
    signAsync: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoginService,
        {
          provide: ISessionRepository,
          useValue: mockSessionRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<LoginService>(LoginService);
    sessionRepo = module.get(ISessionRepository);
    jwtService = module.get(JwtService);

    jest.clearAllMocks();
  });

  afterAll(() => {
    if (previousRefreshExpiresIn === undefined) {
      delete process.env.JWT_REFRESH_EXPIRES_IN;
      return;
    }

    process.env.JWT_REFRESH_EXPIRES_IN = previousRefreshExpiresIn;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('execute', () => {
    const mockUser = new User({
      id: 'user-id-123',
      email: 'valid@email.com',
      name: 'Test User',
      socialName: 'Test Social',
      passwordHash: 'hashed_password_valid',
      isActive: true,
      mustChangePassword: false,
      roles: [UserRole.COORDINATOR],
    });

    const input = {
      user: mockUser,
      password: 'password123',
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0',
    };

    it('should authenticate user, create session and return tokens', async () => {
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockJwtService.signAsync.mockResolvedValue('fake_jwt_token');

      const result = await service.execute(input);

      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: mockUser.id,
        email: mockUser.email,
        roles: [UserRole.COORDINATOR],

        sid: expect.any(String),
      });

      expect(sessionRepo.create).toHaveBeenCalledTimes(1);

      const sessionArg = sessionRepo.create.mock.calls[0][0];
      expect(sessionArg.userId).toBe(mockUser.id);
      expect(sessionArg.refreshToken).toEqual(expect.any(String));
      expect(sessionArg.ipAddress).toBe(input.ipAddress);

      expect(result).toEqual({
        accessToken: 'fake_jwt_token',

        refreshToken: expect.any(String),
        user: {
          id: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
          socialName: mockUser.socialName,
          mustChangePassword: mockUser.mustChangePassword,

          roles: expect.any(Array),
        },
      });
    });

    it('should throw UnauthorizedException if password does not match', async () => {
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.execute(input)).rejects.toThrow(
        UnauthorizedException,
      );

      expect(sessionRepo.create).not.toHaveBeenCalled();
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if user has no password hash set', async () => {
      const userWithoutPassword = new User({
        ...mockUser,
        passwordHash: null,
      });

      const inputInvalid = { ...input, user: userWithoutPassword };

      await expect(service.execute(inputInvalid)).rejects.toThrow(
        UnauthorizedException,
      );

      expect(sessionRepo.create).not.toHaveBeenCalled();
    });

    it('should respect JWT_REFRESH_EXPIRES_IN when creating session expiration', async () => {
      process.env.JWT_REFRESH_EXPIRES_IN = '30m';
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockJwtService.signAsync.mockResolvedValue('fake_jwt_token');

      const before = Date.now();
      await service.execute(input);
      const after = Date.now();

      const sessionArg = sessionRepo.create.mock.calls[0][0];
      const expiresAtMs = sessionArg.expiresAt.getTime();
      const minExpected = before + 30 * 60 * 1000;
      const maxExpected = after + 30 * 60 * 1000;

      expect(expiresAtMs).toBeGreaterThanOrEqual(minExpected);
      expect(expiresAtMs).toBeLessThanOrEqual(maxExpected);
    });
  });
});
