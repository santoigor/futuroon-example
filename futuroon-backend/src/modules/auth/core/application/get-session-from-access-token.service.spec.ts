import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';

import { GetSessionFromAccessTokenService } from './get-session-from-access-token.service';
import { NotFoundException } from '@nestjs/common';
import { ISessionRepository } from '../ports/session-repository.port';
import { Session } from '../domain/session.entity';

describe('GetSessionFromAccessTokenService', () => {
  let service: GetSessionFromAccessTokenService;
  let jwtService: jest.Mocked<JwtService>;
  let sessionRepo: jest.Mocked<ISessionRepository>;

  beforeEach(async () => {
    jwtService = {
      verifyAsync: jest.fn(),
    } as unknown as jest.Mocked<JwtService>;

    sessionRepo = {
      create: jest.fn(),
      deleteByRefreshToken: jest.fn(),
      findAllByUserId: jest.fn(),
      findByUserId: jest.fn(),
      findByUserIdAndIpAndUserAgent: jest.fn(),
      findById: jest.fn(),
      deleteById: jest.fn(),
    } as unknown as jest.Mocked<ISessionRepository>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetSessionFromAccessTokenService,
        { provide: JwtService, useValue: jwtService },
        { provide: ISessionRepository, useValue: sessionRepo },
      ],
    }).compile();

    service = module.get(GetSessionFromAccessTokenService);
  });

  afterEach(() => jest.clearAllMocks());
  it('throws NotFoundException if accessToken is falsy', async () => {
    try {
      await service.execute('', '1.2.3.4', 'ua-string');
      throw new Error('Expected NotFoundException');
    } catch (err) {
      expect(err).toBeInstanceOf(NotFoundException);
    }
    // avoid unbound-method lint warning when asserting on object method

    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  it('throws NotFoundException if verifyAsync does not return object with sub', async () => {
    // return an object without `sub` so the repository lookup will not find a session
    jwtService.verifyAsync.mockResolvedValue({});
    try {
      await service.execute('token', '1.2.3.4', 'ua-string');
      throw new Error('Expected NotFoundException');
    } catch (err) {
      expect(err).toBeInstanceOf(NotFoundException);
    }

    expect(jwtService.verifyAsync).toHaveBeenCalledWith('token');
  });

  it('throws NotFoundException when repository returns null for given ip/userAgent', async () => {
    jwtService.verifyAsync.mockResolvedValue({ sub: 'user-1' });
    sessionRepo.findByUserIdAndIpAndUserAgent.mockResolvedValue(null);

    try {
      await service.execute('token', '1.2.3.4', 'ua-string');
      throw new Error('Expected NotFoundException');
    } catch (err) {
      expect(err).toBeInstanceOf(NotFoundException);
    }

    expect(sessionRepo.findByUserIdAndIpAndUserAgent).toHaveBeenCalledWith(
      'user-1',
      '1.2.3.4',
      'ua-string',
    );
  });

  it('returns session from repository when sub is present', async () => {
    const mockSession = new Session({
      id: 's1',
      userId: 'user-1',
      refreshToken: 'rt-1',
      expiresAt: new Date(Date.now() + 1000 * 60 * 60),
    });

    jwtService.verifyAsync.mockResolvedValue({ sub: 'user-1' });
    sessionRepo.findByUserIdAndIpAndUserAgent.mockResolvedValue(mockSession);

    await expect(
      service.execute('token', '1.2.3.4', 'ua-string'),
    ).resolves.toEqual(mockSession);

    expect(jwtService.verifyAsync).toHaveBeenCalledWith('token');

    expect(sessionRepo.findByUserIdAndIpAndUserAgent).toHaveBeenCalledWith(
      'user-1',
      '1.2.3.4',
      'ua-string',
    );
  });
});
