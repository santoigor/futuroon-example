import { Test, TestingModule } from '@nestjs/testing';
import { ListUserSessionsService } from './list-user-sessions.service';
import { ISessionRepository } from '../ports/session-repository.port';
import { Session } from '../domain/session.entity';
import { NotFoundException } from '@nestjs/common';

describe('ListUserSessionsService', () => {
  let service: ListUserSessionsService;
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
        ListUserSessionsService,
        { provide: ISessionRepository, useValue: mockSessionRepo },
      ],
    }).compile();

    service = module.get(ListUserSessionsService);
    sessionRepo = module.get(ISessionRepository);

    jest.clearAllMocks();
  });

  it('returns sessions with canTerminate for oldest session', async () => {
    const sessions = [
      new Session({
        id: 'session-newer',
        userId: 'user-1',
        refreshToken: 'rt-2',
        ipAddress: '10.0.0.2',
        userAgent: 'UA-2',
        expiresAt: new Date('2030-01-01T00:00:00Z'),
        createdAt: new Date('2026-02-02T00:00:00Z'),
      }),
      new Session({
        id: 'session-oldest',
        userId: 'user-1',
        refreshToken: 'rt-1',
        ipAddress: '10.0.0.1',
        userAgent: 'UA-1',
        expiresAt: new Date('2030-01-01T00:00:00Z'),
        createdAt: new Date('2026-02-01T00:00:00Z'),
      }),
    ];

    sessionRepo.findAllByUserId.mockResolvedValue(sessions);

    const result = await service.execute({
      userId: 'user-1',
      currentSessionId: 'session-oldest',
    });

    expect(result.sessions).toHaveLength(2);

    const oldest = result.sessions.find((item) => item.id === 'session-oldest');
    const newer = result.sessions.find((item) => item.id === 'session-newer');

    expect(oldest?.isOldest).toBe(true);
    expect(oldest?.canTerminate).toBe(false);
    expect(newer?.canTerminate).toBe(true);
  });

  it('throws NotFoundException when current session is not found', async () => {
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
        currentSessionId: 'session-missing',
      }),
    ).rejects.toThrow(NotFoundException);
  });
});
