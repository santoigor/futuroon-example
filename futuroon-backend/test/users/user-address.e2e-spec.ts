import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';

import { UserAddressController } from '../../src/modules/users/api/user-address.controller';
import { CreateAddressService } from '../../src/modules/users/core/application/create-address.service';
import { GetAddressService } from '../../src/modules/users/core/application/get-address.service';
import { UpdateAddressService } from '../../src/modules/users/core/application/update-address.service';
import { Address } from '../../src/modules/users/core/domain/address.entity';

describe('UserAddressController (E2E)', () => {
  let app: INestApplication;

  // Mocks dos Serviços
  const mockCreateService = { execute: jest.fn() };
  const mockGetService = { execute: jest.fn() };
  const mockUpdateService = { execute: jest.fn() };
  const mockTransaction = {
    run: jest.fn((callback) => callback()),
  };

  // Dados Fake
  const fakeAddress = new Address({
    id: 'addr-uuid-123',
    zipCode: '24000-000',
    street: 'Rua Teste',
    number: '10',
    neighborhood: 'Centro',
    city: 'Niterói',
    state: 'RJ',
  });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      // 🚀 ESTRATÉGIA STANDALONE: Apenas o Controller e seus Services mockados
      controllers: [UserAddressController],
      providers: [
        { provide: CreateAddressService, useValue: mockCreateService },
        { provide: GetAddressService, useValue: mockGetService },
        { provide: UpdateAddressService, useValue: mockUpdateService },
        { provide: ITransactionManager, useValue: mockTransaction },
      ],
    })
      // Bypass Auth
      .overrideGuard(AuthGuard('jwt'))
      .useValue({ canActivate: () => true })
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

  describe('POST /users/addresses', () => {
    it('should create an address and return 201', async () => {
      const payload = {
        zipCode: '24000-000',
        street: 'Rua Nova',
        number: '10',
        neighborhood: 'Bairro',
        city: 'Cidade',
        state: 'UF',
      };

      mockCreateService.execute.mockResolvedValue(
        new Address({ ...payload, id: 'new-uuid' }),
      );

      const response = await request(app.getHttpServer())
        .post('/users/addresses')
        .send(payload)
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: 'new-uuid',
          zipCode: payload.zipCode,
        }),
      );
      expect(mockCreateService.execute).toHaveBeenCalled();
    });

    it('should return 400 if validation fails', async () => {
      await request(app.getHttpServer())
        .post('/users/addresses')
        .send({ zipCode: '' }) // Faltando campos
        .expect(400);
    });
  });

  describe('GET /users/addresses/:id', () => {
    it('should return an address by ID (200)', async () => {
      mockGetService.execute.mockResolvedValue(fakeAddress);

      const response = await request(app.getHttpServer())
        .get(`/users/addresses/${fakeAddress.id}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: fakeAddress.id,
          city: fakeAddress.city,
        }),
      );
      expect(mockGetService.execute).toHaveBeenCalledWith(fakeAddress.id);
    });
  });

  describe('PATCH /users/addresses/:id', () => {
    it('should update an address and return 200', async () => {
      const updatePayload = { street: 'Rua Atualizada' };

      mockUpdateService.execute.mockResolvedValue(
        new Address({ ...fakeAddress, ...updatePayload }),
      );

      const response = await request(app.getHttpServer())
        .patch(`/users/addresses/${fakeAddress.id}`)
        .send(updatePayload)
        .expect(200);

      expect(response.body.street).toBe('Rua Atualizada');

      // Verifica se o Service recebeu o ID da rota + o payload
      expect(mockUpdateService.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          id: fakeAddress.id,
          street: 'Rua Atualizada',
        }),
      );
    });
  });
});
