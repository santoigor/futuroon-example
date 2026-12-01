import { Test, TestingModule } from '@nestjs/testing';
import { RevokeUserSessionService } from './revoke-user-session.service';
import { ISessionRepository } from '../ports/session-repository.port';
import { Session } from '../domain/session.entity';
import { BadRequestException, ForbiddenException } from '@nestjs/common';

describe('RevokeUserSessionService', () => {
  let service: RevokeUserSessionService;
  let sessionRepo: jest.Mocked<ISessionRepository>;

  const mockSessionRepo = {
    create: jest.fn(),
    deleteById: jest.fn(),
    deleteByRefreshToken: jest.fn(),
    findAllByUserId: jest.fn(),
    findByUserId: jest.fn(),
    findByUserIdAndIpAndUserAgent: jest.fn(),
    findById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RevokeUserSessionService,
        { provide: ISessionRepository, useValue: mockSessionRepo },
      ],
    }).compile();

    service = module.get(RevokeUserSessionService);
    sessionRepo = module.get(ISessionRepository);

    jest.clearAllMocks();
  });

  it('allows oldest session to revoke another session', async () => {
    const sessions = [
      new Session({
        id: 'session-newer',
        userId: 'user-1',
        refreshToken: 'rt-2',
        expiresAt: new Date('2030-01-01T00:00:00Z'),
        createdAt: new Date('2026-02-02T00:00:00Z'),
      }),
      new Session({
        id: 'session-oldest',
        userId: 'user-1',
        refreshToken: 'rt-1',
        expiresAt: new Date('2030-01-01T00:00:00Z'),
        createdAt: new Date('2026-02-01T00:00:00Z'),
      }),
    ];

    sessionRepo.findAllByUserId.mockResolvedValue(sessions);

    await service.execute({
      userId: 'user-1',
      currentSessionId: 'session-oldest',
      targetSessionId: 'session-newer',
    });

    expect(sessionRepo.deleteById).toHaveBeenCalledWith('session-newer');
  });

  it('throws ForbiddenException when current session is not the oldest', async () => {
    const sessions = [
      new Session({
        id: 'session-oldest',
        userId: 'user-1',
        refreshToken: 'rt-1',
        expiresAt: new Date('2030-01-01T00:00:00Z'),
        createdAt: new Date('2026-02-01T00:00:00Z'),
      }),
      new Session({
        id: 'session-newer',
        userId: 'user-1',
        refreshToken: 'rt-2',
        expiresAt: new Date('2030-01-01T00:00:00Z'),
        createdAt: new Date('2026-02-02T00:00:00Z'),
      }),
    ];

    sessionRepo.findAllByUserId.mockResolvedValue(sessions);

    await expect(
      service.execute({
        userId: 'user-1',
        currentSessionId: 'session-newer',
        targetSessionId: 'session-oldest',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws BadRequestException when trying to revoke oldest session', async () => {
    const sessions = [
      new Session({
        id: 'session-oldest',
        userId: 'user-1',
        refreshToken: 'rt-1',
        expiresAt: new Date('2030-01-01T00:00:00Z'),
        createdAt: new Date('2026-02-01T00:00:00Z'),
      }),
    ];

    sessionRepo.findAllByUserId.mockResolvedValue(sessions);

    await expect(
      service.execute({
        userId: 'user-1',
        currentSessionId: 'session-oldest',
        targetSessionId: 'session-oldest',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
