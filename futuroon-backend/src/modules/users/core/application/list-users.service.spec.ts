import { Test, TestingModule } from '@nestjs/testing';
import { ListUsersService } from './list-users.service';
import { IUserRepository } from '../ports/user-repository.port';
import { User } from '../domain/user.entity';
import { UserRole } from '../../../permissions/core/domain/enums/user-role.enum';

describe('ListUsersService', () => {
  let service: ListUsersService;
  let userRepo: jest.Mocked<IUserRepository>;

  const mockUserRepository: jest.Mocked<IUserRepository> = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    createInvite: jest.fn(),
    findAll: jest.fn(),
    findAllWithFilters: jest.fn(),
    findPending: jest.fn(),
    findByRole: jest.fn(),
    updatePassword: jest.fn(),
    updateUser: jest.fn(),
    deleteById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListUsersService,
        {
          provide: IUserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<ListUsersService>(ListUsersService);
    userRepo = module.get(IUserRepository);

    jest.clearAllMocks();
  });

  it('should return a list of users', async () => {
    // ARRANGE
    const expectedUsers = [
      new User({
        id: '1',
        email: 'admin@test.com',
        name: 'Admin',
        passwordHash: 'hash',
        isActive: true,
        roles: [UserRole.ADMIN],
      }),
      new User({
        id: '2',
        email: 'coord@test.com',
        name: 'Coordinator',
        passwordHash: 'hash',
        isActive: true,
        roles: [UserRole.COORDINATOR],
      }),
    ];

    mockUserRepository.findAll.mockResolvedValue(expectedUsers);

    // ACT
    const result = await service.execute();

    // ASSERT
    expect(userRepo.findAll).toHaveBeenCalledTimes(1);
    expect(result).toHaveLength(2);
    expect(result[0].email).toBe('admin@test.com');
  });

  it('should return empty array if no users found', async () => {
    mockUserRepository.findAll.mockResolvedValue([]);
    const result = await service.execute();
    expect(result).toEqual([]);
  });

  it('should hide ADMIN users for coordinator listing', async () => {
    const expectedUsers = [
      new User({
        id: '1',
        email: 'admin@test.com',
        name: 'Admin',
        passwordHash: 'hash',
        isActive: true,
        roles: [UserRole.ADMIN],
      }),
      new User({
        id: '2',
        email: 'instrutor@test.com',
        name: 'Instrutor',
        passwordHash: 'hash',
        isActive: true,
        roles: [UserRole.INSTRUTOR],
      }),
    ];

    mockUserRepository.findAll.mockResolvedValue(expectedUsers);

    const result = await service.execute(undefined, [UserRole.COORDINATOR]);

    expect(result).toHaveLength(1);
    expect(result[0].email).toBe('instrutor@test.com');
  });

  it('should return empty list for coordinator when filtering by ADMIN role', async () => {
    mockUserRepository.findAllWithFilters.mockResolvedValue([
      new User({
        id: '1',
        email: 'admin@test.com',
        name: 'Admin',
        passwordHash: 'hash',
        isActive: true,
        roles: [UserRole.ADMIN],
      }),
    ]);

    const result = await service.execute({ role: UserRole.ADMIN }, [
      UserRole.COORDINATOR,
    ]);

    expect(userRepo.findAllWithFilters).toHaveBeenCalledWith({
      role: UserRole.ADMIN,
    });
    expect(result).toEqual([]);
  });

  it('should keep only allowed roles for coordinator when filtering by INSTRUTOR', async () => {
    mockUserRepository.findAllWithFilters.mockResolvedValue([
      new User({
        id: '1',
        email: 'admin@test.com',
        name: 'Admin',
        passwordHash: 'hash',
        isActive: true,
        roles: [UserRole.ADMIN],
      }),
      new User({
        id: '2',
        email: 'instrutor@test.com',
        name: 'Instrutor',
        passwordHash: 'hash',
        isActive: true,
        roles: [UserRole.INSTRUTOR],
      }),
    ]);

    const result = await service.execute({ role: UserRole.INSTRUTOR }, [
      UserRole.COORDINATOR,
    ]);

    expect(result).toHaveLength(1);
    expect(result[0].roles).toContain(UserRole.INSTRUTOR);
  });
});
