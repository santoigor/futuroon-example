import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { RedefineVolunteerPasswordService } from './redefine-volunteer-password.service';
import { IUserRepository } from '../ports/user-repository.port';
import { User } from '../domain/user.entity';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
}));

describe('RedefineVolunteerPasswordService', () => {
  let service: RedefineVolunteerPasswordService;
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
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RedefineVolunteerPasswordService,
        {
          provide: IUserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<RedefineVolunteerPasswordService>(
      RedefineVolunteerPasswordService,
    );
    userRepo = module.get(IUserRepository);

    jest.clearAllMocks();
  });

  it('deve redefinir senha com mustChangePassword=true', async () => {
    const userId = '550e8400-e29b-41d4-a716-446655440000';

    userRepo.findById.mockResolvedValue(
      new User({
        id: userId,
        email: 'voluntario@test.com',
        name: 'Voluntário',
        passwordHash: 'old-hash',
        isActive: true,
      }),
    );

    (hash as jest.Mock).mockResolvedValue('new-hash');

    const result = await service.execute({ userId });

    expect(userRepo.findById).toHaveBeenCalledWith(userId);
    expect(userRepo.updatePassword).toHaveBeenCalledWith(
      userId,
      'new-hash',
      true,
    );

    expect(result.temporaryPassword).toMatch(/^[a-f0-9]{16}$/);
    expect(result.message).toBe(
      'Senha redefinida com sucesso. Entregue as credenciais ao usuário.',
    );
  });

  it('deve lançar NotFoundException quando usuário não existe', async () => {
    const userId = '550e8400-e29b-41d4-a716-446655440000';

    userRepo.findById.mockResolvedValue(null);

    await expect(service.execute({ userId })).rejects.toThrow(
      NotFoundException,
    );

    expect(userRepo.updatePassword).not.toHaveBeenCalled();
  });
});
