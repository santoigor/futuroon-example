import { Test, TestingModule } from '@nestjs/testing';
import { ListPendingUsersService } from './list-pending-users.service';
import { IUserRepository } from '../ports/user-repository.port';
import { User } from '../domain/user.entity';
import { UserRole } from '../../../permissions/core/domain/enums/user-role.enum';

describe('ListPendingUsersService', () => {
  let service: ListPendingUsersService;
  let userRepo: jest.Mocked<IUserRepository>;

  const mockUserRepository: jest.Mocked<IUserRepository> = {
    findByEmail: jest.fn(),
    createInvite: jest.fn(),
    findAll: jest.fn(),
    findAllWithFilters: jest.fn(),
    findPending: jest.fn(), // 👈 Mockamos o findPending
    updatePassword: jest.fn(),
    updateUser: jest.fn(),
    findById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListPendingUsersService,
        {
          provide: IUserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<ListPendingUsersService>(ListPendingUsersService);
    userRepo = module.get(IUserRepository);

    jest.clearAllMocks();
  });

  it('should return only pending users', async () => {
    // ARRANGE
    const pendingUser = new User({
      id: 'pending-1',
      email: 'new@test.com',
      name: 'New Volunteer',
      passwordHash: 'secret_hash_to_expose',
      isActive: true,
      mustChangePassword: true, // 👈 IMPORTANTE
      roles: [UserRole.COORDINATOR],
    });

    mockUserRepository.findPending.mockResolvedValue([pendingUser]);

    // ACT
    const result = await service.execute();

    // ASSERT
    expect(userRepo.findPending).toHaveBeenCalledTimes(1);
    expect(result).toHaveLength(1);
    expect(result[0].mustChangePassword).toBe(true);
    expect(result[0].passwordHash).toBe('secret_hash_to_expose');
  });
});
