import { Test, TestingModule } from '@nestjs/testing';
import { FindUserByEmailService } from './find-user-by-email.service';
import { User } from '../domain/user.entity';
import { IUserRepository } from '../ports/user-repository.port';

describe('FindUserByEmailService', () => {
  let service: FindUserByEmailService;
  let userRepo: jest.Mocked<IUserRepository>;

  const mockUserRepository: jest.Mocked<IUserRepository> = {
    findByEmail: jest.fn(),
    createInvite: jest.fn(),
    findAll: jest.fn(),
    findAllWithFilters: jest.fn(),
    findPending: jest.fn(),
    updatePassword: jest.fn(),
    updateUser: jest.fn(),
    findById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindUserByEmailService,
        {
          provide: IUserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<FindUserByEmailService>(FindUserByEmailService);
    userRepo = module.get(IUserRepository);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('execute', () => {
    const email = 'test@example.com';

    it('should return a user when found', async () => {
      const expectedUser = new User({
        id: 'user-id',
        email,
        name: 'Test User',
        passwordHash: 'hash',
        isActive: true,
        mustChangePassword: false,
      });

      mockUserRepository.findByEmail.mockResolvedValue(expectedUser);

      const result = await service.execute(email);

      expect(userRepo.findByEmail).toHaveBeenCalledWith(email);
      expect(result).toEqual(expectedUser);
    });

    it('should return null when user is not found', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      const result = await service.execute(email);

      expect(userRepo.findByEmail).toHaveBeenCalledWith(email);
      expect(result).toBeNull();
    });
  });
});
