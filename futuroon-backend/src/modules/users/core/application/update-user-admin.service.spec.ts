import { NotFoundException } from '@nestjs/common';
import { User } from '../domain/user.entity';
import { PersonalInformation } from '../domain/personal-information.entity';
import { UpdateUserAdminService } from './update-user-admin.service';

describe('UpdateUserAdminService', () => {
  it('deve atualizar usuário e CPF existente', async () => {
    const userRepository = {
      findById: jest
        .fn()
        .mockResolvedValueOnce(
          new User({
            id: 'user-1',
            name: 'Nome',
            email: 'old@test.com',
            passwordHash: null,
            isActive: true,
            personalInformationId: 'pi-1',
          }),
        )
        .mockResolvedValueOnce(
          new User({
            id: 'user-1',
            name: 'Novo Nome',
            email: 'new@test.com',
            passwordHash: null,
            isActive: true,
            personalInformationId: 'pi-1',
            phone: '21999999999',
          }),
        ),
      updateUser: jest.fn(),
    } as any;

    const personalInformationRepository = {
      findById: jest.fn().mockResolvedValue(
        new PersonalInformation({
          id: 'pi-1',
          cpf: '111.111.111-11',
        }),
      ),
      update: jest.fn().mockResolvedValue(
        new PersonalInformation({
          id: 'pi-1',
          cpf: '222.222.222-22',
        }),
      ),
      create: jest.fn(),
    } as any;

    const service = new UpdateUserAdminService(
      userRepository,
      personalInformationRepository,
    );

    const result = await service.execute('user-1', {
      name: 'Novo Nome',
      email: 'new@test.com',
      cpf: '222.222.222-22',
      phone: '21999999999',
    });

    expect(result.email).toBe('new@test.com');
    expect(userRepository.updateUser).toHaveBeenCalledWith('user-1', {
      name: 'Novo Nome',
      email: 'new@test.com',
      phone: '21999999999',
    });
    expect(personalInformationRepository.update).toHaveBeenCalledTimes(1);
  });

  it('deve criar personal_information quando usuário não possui vínculo', async () => {
    const userRepository = {
      findById: jest
        .fn()
        .mockResolvedValueOnce(
          new User({
            id: 'user-2',
            name: 'Nome',
            email: 'old@test.com',
            passwordHash: null,
            isActive: true,
            personalInformationId: null,
          }),
        )
        .mockResolvedValueOnce(
          new User({
            id: 'user-2',
            name: 'Nome',
            email: 'new@test.com',
            passwordHash: null,
            isActive: true,
            personalInformationId: 'pi-2',
          }),
        ),
      updateUser: jest.fn(),
    } as any;

    const personalInformationRepository = {
      findById: jest.fn(),
      update: jest.fn(),
      create: jest.fn().mockResolvedValue(
        new PersonalInformation({
          id: 'pi-2',
          cpf: '123.456.789-00',
        }),
      ),
    } as any;

    const service = new UpdateUserAdminService(
      userRepository,
      personalInformationRepository,
    );

    await service.execute('user-2', {
      name: 'Nome',
      email: 'new@test.com',
      cpf: '123.456.789-00',
    });

    expect(personalInformationRepository.create).toHaveBeenCalledTimes(1);
    expect(userRepository.updateUser).toHaveBeenCalledWith('user-2', {
      personalInformationId: 'pi-2',
    });
  });

  it('deve lançar NotFoundException quando usuário não existir', async () => {
    const userRepository = {
      findById: jest.fn().mockResolvedValue(null),
      updateUser: jest.fn(),
    } as any;

    const personalInformationRepository = {
      findById: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
    } as any;

    const service = new UpdateUserAdminService(
      userRepository,
      personalInformationRepository,
    );

    await expect(
      service.execute('missing', {
        name: 'Nome',
        email: 'mail@test.com',
        cpf: '123.456.789-00',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
