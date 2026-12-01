import { NotFoundException } from '@nestjs/common';
import { User } from '../domain/user.entity';
import { ToggleUserStatusService } from './toggle-user-status.service';

describe('ToggleUserStatusService', () => {
  it('deve alternar isActive de true para false', async () => {
    const repository = {
      findById: jest
        .fn()
        .mockResolvedValueOnce(
          new User({
            id: 'user-1',
            name: 'Nome',
            email: 'a@test.com',
            passwordHash: null,
            isActive: true,
          }),
        )
        .mockResolvedValueOnce(
          new User({
            id: 'user-1',
            name: 'Nome',
            email: 'a@test.com',
            passwordHash: null,
            isActive: false,
          }),
        ),
      updateUser: jest.fn(),
    } as any;

    const service = new ToggleUserStatusService(repository);

    const result = await service.execute('user-1');

    expect(result.isActive).toBe(false);
    expect(repository.updateUser).toHaveBeenCalledWith('user-1', {
      isActive: false,
    });
  });

  it('deve lançar NotFoundException quando usuário não existir', async () => {
    const repository = {
      findById: jest.fn().mockResolvedValue(null),
      updateUser: jest.fn(),
    } as any;

    const service = new ToggleUserStatusService(repository);

    await expect(service.execute('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
