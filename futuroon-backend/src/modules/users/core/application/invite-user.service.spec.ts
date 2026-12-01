import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { InviteUserService } from './invite-user.service';
import { User } from '../domain/user.entity';
import { IUserRepository } from '../ports/user-repository.port';
import { UserRole } from '../../../permissions/core/domain/enums/user-role.enum';

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed_password_123'),
}));

describe('InviteUserService', () => {
  let service: InviteUserService;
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
        InviteUserService,
        {
          provide: IUserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<InviteUserService>(InviteUserService);
    userRepo = module.get(IUserRepository);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('execute', () => {
    const input = {
      email: 'new@user.com',
      name: 'New User',
      socialName: 'New Social',
      roles: [UserRole.COORDINATOR, UserRole.HUMAN_RESOURCES],
    };

    it('should create a user invite successfully when user does not exist', async () => {
      mockUserRepository.findByEmail.mockResolvedValue(null);

      const expectedUser = new User({
        id: 'user-id-123',
        email: input.email,
        name: input.name,
        socialName: input.socialName,
        passwordHash: 'hashed_password_123',
        isActive: true,
        mustChangePassword: true,
      });
      mockUserRepository.createInvite.mockResolvedValue(expectedUser);

      const result = await service.execute(input);

      expect(userRepo.findByEmail).toHaveBeenCalledWith(input.email);

      expect(userRepo.createInvite).toHaveBeenCalledWith(
        input.email,
        input.name,
        input.socialName,
        'hashed_password_123',
        input.roles,
        true,
      );

      expect(result).toEqual({
        userId: 'user-id-123',
        email: input.email,

        temporaryPassword: expect.any(String),

        message: expect.any(String),
      });

      expect(result.temporaryPassword.length).toBeGreaterThan(0);
    });

    it('should throw ConflictException if email already exists', async () => {
      mockUserRepository.findByEmail.mockResolvedValue({
        id: 'existing-id',
      } as User);

      await expect(service.execute(input)).rejects.toThrow(ConflictException);

      expect(userRepo.createInvite).not.toHaveBeenCalled();
    });
  });
});
