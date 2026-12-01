import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';

import { UserPersonalInformationController } from '../../src/modules/users/api/user-personal-information.controller';
import { GetPersonalInformationService } from '../../src/modules/users/core/application/get-personal-information.service';
import { GetUserByIdService } from '../../src/modules/users/core/application/get-user-by-id.service';
import { GetUserWithPersonalInformationService } from '../../src/modules/users/core/application/get-user-with-personal-information.service';
import { CreateUserProfileCompleteService } from '../../src/modules/users/core/application/create-user-profile-complete.service';
import { UpdateUserProfileCompleteService } from '../../src/modules/users/core/application/update-user-profile-complete.service';
import { PersonalInformation } from '../../src/modules/users/core/domain/personal-information.entity';

import { Address } from '../../src/modules/users/core/domain/address.entity';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';

describe('UserPersonalInformationController (E2E)', () => {
  let app: INestApplication;

  const mockGetProfile = { execute: jest.fn() };
  const mockCreateUserProfileCompleteService = { execute: jest.fn() };
  const mockUpdateUserProfileCompleteService = { execute: jest.fn() };
  const mockGetUserByIdService = {
    execute: jest
      .fn()
      .mockResolvedValue({ phone: '999', email: 'a@a.com', socialName: null }),
  };

  const mockGetUserWithPersonalInformationService = {
    execute: jest.fn().mockResolvedValue({
      id: 'user-uuid',
      personalInformationId: 'info-uuid',
    }),
  };

  // Fake Data
  const fakeUserId = 'user-uuid';
  const fakeAddressId = 'addr-uuid-123';

  const fakeAddress = new Address({
    id: fakeAddressId,
    zipCode: '24000-000',
    street: 'Rua Teste',
    number: '123',
    neighborhood: 'Centro',
    city: 'Niterói',
    state: 'RJ',
  });

  const fakeInfo = new PersonalInformation({
    id: 'info-uuid',
    userId: fakeUserId,
    cpf: '111.222.333-44',
    addressId: fakeAddressId,
    address: fakeAddress, // Vinculado
  });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [UserPersonalInformationController],
      providers: [
        { provide: GetPersonalInformationService, useValue: mockGetProfile },
        {
          provide: CreateUserProfileCompleteService,
          useValue: mockCreateUserProfileCompleteService,
        },
        {
          provide: UpdateUserProfileCompleteService,
          useValue: mockUpdateUserProfileCompleteService,
        },
        // transaction manager mock
        { provide: ITransactionManager, useValue: { run: (fn: any) => fn() } },
        { provide: GetUserByIdService, useValue: mockGetUserByIdService },
        {
          provide: GetUserWithPersonalInformationService,
          useValue: mockGetUserWithPersonalInformationService,
        },
      ],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue({
        canActivate: (context) => {
          const req = context.switchToHttp().getRequest();
          req.user = { id: fakeUserId };
          return true;
        },
      })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /users/profile', () => {
    it('should create address AND profile, then return 201', async () => {
      // Payload agora tem objeto address
      const payload = {
        cpf: '111.222.333-44',
        address: {
          zipCode: '24000-000',
          street: 'Rua Teste',
          number: '123',
          neighborhood: 'Centro',
          city: 'Niterói',
          state: 'RJ',
        },
      };

      // 1. Mock do Endereço retornando o objeto criado com ID
      mockCreateUserProfileCompleteService.execute.mockResolvedValue(fakeInfo);

      const response = await request(app.getHttpServer())
        .post('/users/profile')
        .send(payload)
        .expect(201);

      // Verificações
      expect(response.body.id).toBe(fakeInfo.id);
      expect(response.body.address.id).toBe(fakeAddressId); // Verifica se o endereço voltou aninhado

      expect(mockCreateUserProfileCompleteService.execute).toHaveBeenCalledWith(
        fakeUserId,
        payload,
      );
    });
  });

  describe('GET /users/profile', () => {
    it('should return my profile (200)', async () => {
      mockGetProfile.execute.mockResolvedValue(fakeInfo);

      const response = await request(app.getHttpServer())
        .get('/users/profile')
        .expect(200);

      expect(response.body.cpf).toBe(fakeInfo.cpf);
      expect(mockGetProfile.execute).toHaveBeenCalledWith('info-uuid');
    });
  });

  describe('PATCH /users/profile', () => {
    it('should update address AND profile, then return 200', async () => {
      const updatePayload = {
        phone: '999',
        address: { street: 'Rua Nova' },
      };

      const updatedInfo = new PersonalInformation({
        ...fakeInfo,
        phone: '999',
      });
      mockUpdateUserProfileCompleteService.execute.mockResolvedValue(
        updatedInfo,
      );

      await request(app.getHttpServer())
        .patch('/users/profile')
        .send(updatePayload)
        .expect(200);

      expect(mockUpdateUserProfileCompleteService.execute).toHaveBeenCalledWith(
        fakeUserId,
        updatePayload,
      );
    });
  });
});
