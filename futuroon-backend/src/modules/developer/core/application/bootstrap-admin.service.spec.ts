import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { BootstrapAdminService } from './bootstrap-admin.service';
import { IUserRepository } from '@/modules/users/core/ports/user-repository.port';
import { User } from '@/modules/users/core/domain/user.entity';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed_password_123'),
}));

describe('BootstrapAdminService', () => {
  let service: BootstrapAdminService;
  let userRepo: jest.Mocked<IUserRepository>;

  const mockUserRepository: jest.Mocked<IUserRepository> = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    createInvite: jest.fn(),
    findAll: jest.fn(),
    findPending: jest.fn(),
    findByRole: jest.fn(),
    updatePassword: jest.fn(),
    updateUser: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BootstrapAdminService,
        {
          provide: IUserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<BootstrapAdminService>(BootstrapAdminService);
    userRepo = module.get(IUserRepository);

    jest.clearAllMocks();
  });

  it('deve criar admin bootstrap quando não há admin no sistema', async () => {
    userRepo.findByRole.mockResolvedValue([]);
    userRepo.findByEmail.mockResolvedValue(null);
    userRepo.createInvite.mockResolvedValue(
      new User({
        id: 'admin-uuid-123',
        email: 'admin@futuroon.org',
        name: 'Admin Bootstrap',
        socialName: null,
        passwordHash: 'hashed_password_123',
        isActive: true,
        mustChangePassword: true,
        roles: [UserRole.ADMIN],
      }),
    );

    const result = await service.execute({
      email: 'admin@futuroon.org',
      name: 'Admin Bootstrap',
      socialName: null,
    });

    expect(userRepo.findByRole).toHaveBeenCalledWith(UserRole.ADMIN);
    expect(userRepo.createInvite).toHaveBeenCalledWith(
      'admin@futuroon.org',
      'Admin Bootstrap',
      null,
      'hashed_password_123',
      [UserRole.ADMIN],
      true,
    );

    expect(hash).toHaveBeenCalled();
    expect(result.userId).toBe('admin-uuid-123');
    expect(result.email).toBe('admin@futuroon.org');
    expect(result.temporaryPassword).toEqual(expect.any(String));
    expect(result.temporaryPassword.length).toBeGreaterThan(0);
  });

  it('deve falhar quando já existe admin', async () => {
    userRepo.findByRole.mockResolvedValue([
      new User({
        id: 'existing-admin',
        email: 'existing@futuroon.org',
        name: 'Admin Existente',
        socialName: null,
        passwordHash: 'hash',
        isActive: true,
        roles: [UserRole.ADMIN],
      }),
    ]);

    await expect(
      service.execute({
        email: 'admin@futuroon.org',
        name: 'Admin Bootstrap',
      }),
    ).rejects.toThrow(ConflictException);

    expect(userRepo.createInvite).not.toHaveBeenCalled();
  });

  it('deve falhar quando email já existe', async () => {
    userRepo.findByRole.mockResolvedValue([]);
    userRepo.findByEmail.mockResolvedValue(
      new User({
        id: 'existing-user',
        email: 'admin@futuroon.org',
        name: 'Usuário Existente',
        socialName: null,
        passwordHash: 'hash',
        isActive: true,
      }),
    );

    await expect(
      service.execute({
        email: 'admin@futuroon.org',
        name: 'Admin Bootstrap',
      }),
    ).rejects.toThrow(ConflictException);

    expect(userRepo.createInvite).not.toHaveBeenCalled();
  });
});
