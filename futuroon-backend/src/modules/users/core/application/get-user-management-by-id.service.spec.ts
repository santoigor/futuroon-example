import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { GetUserManagementByIdService } from './get-user-management-by-id.service';
import { IUserRepository } from '../ports/user-repository.port';
import { User } from '../domain/user.entity';
import { UserRole } from '../../../permissions/core/domain/enums/user-role.enum';

describe('GetUserManagementByIdService', () => {
  let repo: IUserRepository;
  let service: GetUserManagementByIdService;

  beforeEach(() => {
    repo = {
      findById: jest.fn(),
    } as unknown as IUserRepository;
    service = new GetUserManagementByIdService(repo);
  });

  it('deve retornar usuário para admin', async () => {
    const user = new User({
      id: 'u-1',
      email: 'instrutor@test.com',
      name: 'Instrutor',
      passwordHash: 'hash',
      isActive: true,
      roles: [UserRole.INSTRUTOR],
    });

    (repo.findById as jest.Mock).mockResolvedValue(user);

    const result = await service.execute('u-1', [UserRole.ADMIN]);

    expect(result.id).toBe('u-1');
  });

  it('deve bloquear coordenador ao consultar admin', async () => {
    const user = new User({
      id: 'u-admin',
      email: 'admin@test.com',
      name: 'Admin',
      passwordHash: 'hash',
      isActive: true,
      roles: [UserRole.ADMIN],
    });

    (repo.findById as jest.Mock).mockResolvedValue(user);

    await expect(
      service.execute('u-admin', [UserRole.COORDINATOR]),
    ).rejects.toThrow(ForbiddenException);
  });

  it('deve lançar not found quando usuário não existir', async () => {
    (repo.findById as jest.Mock).mockResolvedValue(null);

    await expect(service.execute('missing', [UserRole.ADMIN])).rejects.toThrow(
      NotFoundException,
    );
  });

  it('deve permitir coordenador consultar instrutor', async () => {
    const user = new User({
      id: 'u-instrutor',
      email: 'instrutor@test.com',
      name: 'Instrutor',
      passwordHash: 'hash',
      isActive: true,
      roles: [UserRole.INSTRUTOR],
    });

    (repo.findById as jest.Mock).mockResolvedValue(user);

    const result = await service.execute('u-instrutor', [UserRole.COORDINATOR]);

    expect(result.id).toBe('u-instrutor');
  });
});
