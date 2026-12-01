import { Test, TestingModule } from '@nestjs/testing';
import { GetUserWithPersonalInformationService } from './get-user-with-personal-information.service';
import { GetUserByIdService } from './get-user-by-id.service';
import { User } from '../domain/user.entity';
import { NotFoundException } from '@nestjs/common';

describe('GetUserWithPersonalInformationService', () => {
  let service: GetUserWithPersonalInformationService;
  let getUserById: GetUserByIdService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetUserWithPersonalInformationService,
        { provide: GetUserByIdService, useValue: { execute: jest.fn() } },
      ],
    }).compile();
    service = module.get<GetUserWithPersonalInformationService>(
      GetUserWithPersonalInformationService,
    );
    getUserById = module.get<GetUserByIdService>(GetUserByIdService);
  });

  it('should return user if has info', async () => {
    const user = new User({ id: 'u1', personalInformationId: 'pi-1' });
    jest.spyOn(getUserById, 'execute').mockResolvedValue(user);

    const result = await service.execute('u1');
    expect(result).toEqual(user);
  });

  it('should throw if user not found', async () => {
    jest.spyOn(getUserById, 'execute').mockResolvedValue(null);
    await expect(service.execute('u1')).rejects.toThrow(NotFoundException);
  });

  it('should throw if user has no info', async () => {
    const user = new User({ id: 'u1' });
    jest.spyOn(getUserById, 'execute').mockResolvedValue(user);
    await expect(service.execute('u1')).rejects.toThrow(NotFoundException);
  });
});
