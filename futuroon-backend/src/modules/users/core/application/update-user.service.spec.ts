import { IUserRepository } from '../ports/user-repository.port';
import { UpdateUserService } from './update-user.service';

describe('UpdateUserService', () => {
  let service: UpdateUserService;
  let repo: IUserRepository;

  beforeEach(() => {
    repo = {
      updateUser: jest.fn(),
    } as any;
    service = new UpdateUserService(repo);
  });

  it('deve chamar o repository com os dados parciais', async () => {
    await service.execute('user-1', { phone: '99999-9999', name: 'Novo Nome' });

    expect(repo.updateUser).toHaveBeenCalledWith('user-1', {
      phone: '99999-9999',
      name: 'Novo Nome',
    });
  });
});
