import { NotFoundException } from '@nestjs/common';
import { IUserRepository } from '../ports/user-repository.port';
import { GetUserByIdService } from './get-user-by-id.service';
import { User } from '../domain/user.entity';

describe('GetUserByIdService', () => {
  let repo: IUserRepository;
  let service: GetUserByIdService;

  beforeEach(() => {
    repo = {
      findById: jest.fn(),
    } as any;
    service = new GetUserByIdService(repo);
  });

  it('deve retornar apenas email e phone no DTO', async () => {
    const user: User = {
      id: '1',
      email: 'a@a.com',
      name: 'A',
      passwordHash: 'hash',
      isActive: true,
      mustChangePassword: false,
      roles: [],

      hasRole: (_role: string) => false,
      isPendingSetup: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      phone: '999',
      personalInformationId: null,
    };
    (repo.findById as jest.Mock).mockResolvedValue(user);
    const result = await service.execute('1');
    expect(result).toEqual({
      email: 'a@a.com',
      phone: '999',
      name: 'A',
      socialName: null,
      personalInformationId: null,
      educationalLevelId: null,
      educationalLevel: null,
    });

    expect((result as any).passwordHash).toBeUndefined();

    expect((result as any).id).toBeUndefined();
  });

  it('deve lançar NotFoundException se não encontrar usuário', async () => {
    (repo.findById as jest.Mock).mockResolvedValue(null);
    await expect(service.execute('notfound')).rejects.toThrow(
      NotFoundException,
    );
  });
});
