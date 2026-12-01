import { NotFoundException } from '@nestjs/common';
import { User } from '../domain/user.entity';
import { DeleteUserService } from './delete-user.service';

describe('DeleteUserService', () => {
  it('deve excluir usuário existente', async () => {
    const repository = {
      findById: jest.fn().mockResolvedValue(
        new User({
          id: 'user-1',
          name: 'Nome',
          email: 'a@test.com',
          passwordHash: null,
          isActive: true,
        }),
      ),
      deleteById: jest.fn(),
    } as any;

    const service = new DeleteUserService(repository);

    await service.execute('user-1');

    expect(repository.deleteById).toHaveBeenCalledWith('user-1');
  });

  it('deve lançar NotFoundException quando usuário não existir', async () => {
    const repository = {
      findById: jest.fn().mockResolvedValue(null),
      deleteById: jest.fn(),
    } as any;

    const service = new DeleteUserService(repository);

    await expect(service.execute('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
