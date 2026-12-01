import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
  CanActivate,
  NotFoundException,
} from '@nestjs/common';
import request from 'supertest';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { ROLES_KEY } from '../../src/shared/api/decorators/roles.decorator';
import { UsersVolunteersController } from '../../src/modules/users/api/users-volunteers.controller';
import { CreatePublicVolunteerService } from '../../src/modules/users/core/application/create-public-volunteer.service';
import { ListVolunteersService } from '../../src/modules/users/core/application/list-volunteers.service';
import { UpdateVolunteerStatusService } from '../../src/modules/users/core/application/update-volunteer-status.service';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';
import { UserRole } from '../../src/modules/permissions/core/domain/enums/user-role.enum';

describe('Users Volunteers Controller (E2E)', () => {
  let app: INestApplication;

  const mockCreatePublicVolunteer = { execute: jest.fn() };
  const mockListVolunteers = { execute: jest.fn() };
  const mockUpdateVolunteerStatus = { execute: jest.fn() };
  const mockTransactionManager = {
    run: jest.fn((callback) => callback()),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [UsersVolunteersController],
      providers: [
        {
          provide: CreatePublicVolunteerService,
          useValue: mockCreatePublicVolunteer,
        },
        { provide: ListVolunteersService, useValue: mockListVolunteers },
        {
          provide: UpdateVolunteerStatusService,
          useValue: mockUpdateVolunteerStatus,
        },
        { provide: ITransactionManager, useValue: mockTransactionManager },
      ],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalGuards(
      new (class implements CanActivate {
        canActivate(): boolean {
          return true;
        }
      })(),
    );
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('POST /users/volunteers/public -> deve criar voluntário', async () => {
    mockCreatePublicVolunteer.execute.mockResolvedValue({
      userId: 'user-1',
      volunteerProfileId: 'profile-1',
      status: 'NOVO',
    });

    const response = await request(app.getHttpServer())
      .post('/users/volunteers/public')
      .send({
        personalInformation: {
          name: 'Maria',
          email: 'maria@teste.com',
          phone: '21999999999',
          birthDate: '1995-01-01',
          genderIdentityId: 1,
          ethnicityId: 1,
          address: {
            zipCode: '24000000',
            street: 'Rua A',
            number: '10',
            neighborhood: 'Centro',
            city: 'Niterói',
            state: 'RJ',
          },
        },
        volunteerProfile: {
          areaOfInterest: 'Apoio',
          motivation: 'Contribuir',
          skills: 'Comunicação',
          availability: 'Noite',
          hasExperience: true,
          source: 'Indicação',
        },
      })
      .expect(201);

    expect(response.body.userId).toBe('user-1');
    expect(mockCreatePublicVolunteer.execute).toHaveBeenCalledTimes(1);
    expect(mockTransactionManager.run).toHaveBeenCalledTimes(1);
  });

  it('POST /users/volunteers/public -> deve validar payload inválido', async () => {
    await request(app.getHttpServer())
      .post('/users/volunteers/public')
      .send({
        personalInformation: {
          name: '',
          email: 'inválido',
          address: {
            zipCode: '',
          },
        },
      })
      .expect(400);
  });

  it('GET /users/volunteers -> deve listar voluntários com paginação', async () => {
    mockListVolunteers.execute.mockResolvedValue({
      data: [
        {
          userId: 'user-1',
          name: 'Maria',
          email: 'maria@teste.com',
          phone: '21999999999',
          areaOfInterest: 'Apoio',
          status: 'NOVO',
          source: 'Indicação',
          hasExperience: true,
          createdAt: new Date('2026-02-26T10:00:00.000Z'),
        },
      ],
      total: 1,
    });

    const response = await request(app.getHttpServer())
      .get(
        '/users/volunteers?search=maria&status=NOVO&areaOfInterest=Apoio&page=0&pageSize=10',
      )
      .expect(200);

    expect(response.body.total).toBe(1);
    expect(response.body.data[0].userId).toBe('user-1');
    expect(mockListVolunteers.execute).toHaveBeenCalledWith({
      page: 0,
      pageSize: 10,
      search: 'maria',
      status: 'NOVO',
      areaOfInterest: 'Apoio',
    });
  });

  it('PATCH /users/volunteers/:id/status -> deve atualizar status', async () => {
    mockUpdateVolunteerStatus.execute.mockResolvedValue({
      userId: 'user-1',
      name: 'Maria',
      email: 'maria@teste.com',
      phone: null,
      areaOfInterest: 'Apoio',
      status: 'CONTATADO',
      source: 'Indicação',
      hasExperience: true,
      createdAt: new Date('2026-02-26T10:00:00.000Z'),
    });

    const response = await request(app.getHttpServer())
      .patch('/users/volunteers/user-1/status')
      .send({ status: 'CONTATADO' })
      .expect(200);

    expect(response.body.status).toBe('CONTATADO');
  });

  it('PATCH /users/volunteers/:id/status -> deve retornar 404 quando não encontrado', async () => {
    mockUpdateVolunteerStatus.execute.mockRejectedValue(
      new NotFoundException('Voluntário não encontrado.'),
    );

    await request(app.getHttpServer())
      .patch('/users/volunteers/missing/status')
      .send({ status: 'ATIVO' })
      .expect(404);
  });

  it('metadata de roles -> deve permitir HUMAN_RESOURCES no GET /users/volunteers', () => {
    const roles = Reflect.getMetadata(
      ROLES_KEY,
      UsersVolunteersController.prototype.list,
    ) as UserRole[];

    expect(roles).toContain(UserRole.HUMAN_RESOURCES);
  });

  it('metadata de roles -> deve permitir HUMAN_RESOURCES no PATCH /users/volunteers/:id/status', () => {
    const roles = Reflect.getMetadata(
      ROLES_KEY,
      UsersVolunteersController.prototype.updateStatus,
    ) as UserRole[];

    expect(roles).toContain(UserRole.HUMAN_RESOURCES);
  });
});
