import { Test, TestingModule } from '@nestjs/testing';
import {
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { LogoutService } from './logout.service';
import { ISessionRepository } from '../ports/session-repository.port';

describe('LogoutService', () => {
  let service: LogoutService;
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
        LogoutService,
        { provide: ISessionRepository, useValue: mockSessionRepo },
      ],
    }).compile();

    service = module.get<LogoutService>(LogoutService);
    sessionRepo = module.get(ISessionRepository);

    jest.clearAllMocks();
  });

  it('should be defined', (): void => {
    expect(service).toBeDefined();
  });

  it('should call repository to delete session by id', async () => {
    const sessionId = 'some-session-id';
    sessionRepo.findById.mockResolvedValueOnce({ id: sessionId } as never);
    sessionRepo.findById.mockResolvedValueOnce(null);

    await service.execute(sessionId);

    expect(sessionRepo.deleteById).toHaveBeenCalledWith(sessionId);
    expect(sessionRepo.findById).toHaveBeenNthCalledWith(1, sessionId);
    expect(sessionRepo.findById).toHaveBeenNthCalledWith(2, sessionId);
  });

  it('should throw UnauthorizedException when session does not exist', async () => {
    const sessionId = 'missing-session-id';
    sessionRepo.findById.mockResolvedValueOnce(null);

    await expect(service.execute(sessionId)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    expect(sessionRepo.deleteById).not.toHaveBeenCalled();
  });

  it('should throw InternalServerErrorException when session still exists after delete', async () => {
    const sessionId = 'stale-session-id';
    sessionRepo.findById.mockResolvedValueOnce({ id: sessionId } as never);
    sessionRepo.findById.mockResolvedValueOnce({ id: sessionId } as never);

    await expect(service.execute(sessionId)).rejects.toBeInstanceOf(
      InternalServerErrorException,
    );

    expect(sessionRepo.deleteById).toHaveBeenCalledWith(sessionId);
  });
});
