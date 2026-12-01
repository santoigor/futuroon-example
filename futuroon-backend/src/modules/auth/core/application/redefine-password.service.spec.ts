import { RedefinePasswordService } from './redefine-password.service';
import { IUserRepository } from '@/modules/users/core/ports/user-repository.port';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('RedefinePasswordService', () => {
  let service: RedefinePasswordService;
  let userRepo: jest.Mocked<IUserRepository>;

  beforeEach(() => {
    userRepo = {
      updatePassword: jest.fn(),
    } as unknown as jest.Mocked<IUserRepository>;
    service = new RedefinePasswordService(userRepo);
  });

  it('deve redefinir a senha com sucesso', async () => {
    await service.execute({ userId: 'user-1', newPassword: 'SenhaForte123' });

    expect(userRepo.updatePassword).toHaveBeenCalledWith(
      'user-1',
      expect.any(String),
      false,
    );
  });

  it('deve lançar NotFoundException se userId não for informado', async () => {
    await expect(
      service.execute({ userId: '', newPassword: 'SenhaForte123' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('deve lançar BadRequestException se senha for inválida', async () => {
    await expect(
      service.execute({ userId: 'user-1', newPassword: '123' }),
    ).rejects.toThrow(BadRequestException);
  });
});
