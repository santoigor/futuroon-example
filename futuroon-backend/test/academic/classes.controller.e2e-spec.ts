import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
  CanActivate,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import request from 'supertest';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';

import { ClassesController } from '../../src/modules/academic/api/classes.controller';
import { CreateClassService } from '../../src/modules/academic/core/application/create-class.service';
import { ListClassesService } from '../../src/modules/academic/core/application/list-classes.service';
import { GetClassDashboardService } from '../../src/modules/academic/core/application/get-class-dashboard.service';
import { UpdateClassService } from '../../src/modules/academic/core/application/update-class.service';
import { UpdateClassStatusService } from '../../src/modules/academic/core/application/update-class-status.service';
import { GetSyllabusService } from '../../src/modules/academic/core/application/get-syllabus.service';
import { ListRecentClassesService } from '../../src/modules/academic/core/application/list-recent-classes.service';
import { ListClassesLookupService } from '../../src/modules/academic/core/application/list-class-lookup.service';
import { DeleteClassService } from '../../src/modules/academic/core/application/delete-class.service';
import { GetUserByIdService } from '../../src/modules/users/core/application/get-user-by-id.service';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';

describe('Classes Controller (E2E)', () => {
  let app: INestApplication;

  const mockCreate = { execute: jest.fn() };
  const mockList = { execute: jest.fn() };
  const mockGetDashboard = { execute: jest.fn() };
  const mockUpdate = { execute: jest.fn() };
  const mockUpdateStatus = { execute: jest.fn() };
  const mockGetSyllabus = { execute: jest.fn() };
  const mockGetUserById = { execute: jest.fn() };
  const mockListRecent = { execute: jest.fn() };
  const mockListLookup = { execute: jest.fn() };
  const mockDelete = { execute: jest.fn() };
  const mockTransaction = {
    run: jest.fn((callback) => callback()),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ClassesController],
      providers: [
        { provide: CreateClassService, useValue: mockCreate },
        { provide: ListClassesService, useValue: mockList },
        { provide: GetClassDashboardService, useValue: mockGetDashboard },
        { provide: UpdateClassService, useValue: mockUpdate },
        { provide: UpdateClassStatusService, useValue: mockUpdateStatus },
        { provide: GetSyllabusService, useValue: mockGetSyllabus },
        { provide: GetUserByIdService, useValue: mockGetUserById },
        { provide: ListRecentClassesService, useValue: mockListRecent },
        { provide: ListClassesLookupService, useValue: mockListLookup },
        { provide: DeleteClassService, useValue: mockDelete },
        { provide: ITransactionManager, useValue: mockTransaction },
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

  beforeEach(() => jest.clearAllMocks());

  it('GET /classes -> list', async () => {
    mockList.execute.mockResolvedValue({
      data: [
        {
          class: {
            id: 'id-1',
            code: 'C1',
            startDate: new Date('2026-03-01T00:00:00.000Z'),
            endDate: new Date('2026-06-01T00:00:00.000Z'),
            startTime: '19:00',
            endTime: '22:00',
            daysOfWeek: [1, 3],
            room: 'Sala 1',
            capacity: 20,
            status: 'PLANEJADA',
            instructorId: 'instructor-1',
            syllabusId: 'syllabus-1',
            createdAt: new Date('2026-02-01T00:00:00.000Z'),
            updatedAt: new Date('2026-02-01T00:00:00.000Z'),
          },
          instructorName: 'Instrutor Exemplo',
          syllabusName: 'Ementa Exemplo',
        },
      ],
      total: 1,
    });

    const res = await request(app.getHttpServer()).get('/classes').expect(200);

    expect(res.body.total).toBe(1);
    expect(res.body.data[0].instructorName).toBe('Instrutor Exemplo');
    expect(res.body.data[0].syllabusName).toBe('Ementa Exemplo');
    expect(mockList.execute).toHaveBeenCalledWith({
      page: 0,
      pageSize: 10,
      status: undefined,
      courseId: undefined,
      date: undefined,
      sortOrder: 'desc',
    });
  });

  it('GET /classes -> list with filters', async () => {
    mockList.execute.mockResolvedValue({
      data: [
        {
          class: {
            id: 'id-2',
            code: 'C2',
            startDate: new Date('2026-03-10T00:00:00.000Z'),
            endDate: new Date('2026-06-10T00:00:00.000Z'),
            startTime: '19:00',
            endTime: '22:00',
            daysOfWeek: [2, 4],
            room: 'Sala 2',
            capacity: 25,
            status: 'EM_ANDAMENTO',
            instructorId: 'instructor-2',
            syllabusId: 'syllabus-2',
            createdAt: new Date('2026-02-10T00:00:00.000Z'),
            updatedAt: new Date('2026-02-10T00:00:00.000Z'),
          },
          instructorName: 'Instrutor Filtro',
          syllabusName: 'Ementa Filtro',
        },
      ],
      total: 1,
    });

    const filteredResponse = await request(app.getHttpServer())
      .get(
        '/classes?status=EM_ANDAMENTO&courseId=2&page=1&pageSize=5&date=2026-03-10&sortOrder=asc',
      )
      .expect(200);

    expect(filteredResponse.body.data[0].instructorName).toBe(
      'Instrutor Filtro',
    );
    expect(filteredResponse.body.data[0].syllabusName).toBe('Ementa Filtro');

    expect(mockList.execute).toHaveBeenCalledWith({
      page: 1,
      pageSize: 5,
      status: 'EM_ANDAMENTO',
      courseId: 2,
      date: new Date('2026-03-10'),
      sortOrder: 'asc',
    });
  });

  it('POST /classes -> create', async () => {
    mockGetSyllabus.execute.mockResolvedValue({ id: 'syllabus' });
    mockGetUserById.execute.mockResolvedValue({});
    mockCreate.execute.mockResolvedValue({
      id: 'id',
      code: 'C',
      startDate: new Date(),
      endDate: new Date(),
      startTime: '19:00',
      endTime: '22:00',
      daysOfWeek: [1, 3],
      capacity: 10,
      status: 'PLANEJADA',
      instructorId: 'instructor',
      syllabusId: 'syllabus',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const res = await request(app.getHttpServer())
      .post('/classes')
      .send({
        code: 'C',
        startDate: '2026-03-01',
        endDate: '2026-06-01',
        startTime: '19:00',
        endTime: '22:00',
        daysOfWeek: [1, 3],
        capacity: 10,
        instructorId: 'instructor',
        syllabusId: 'syllabus',
      })
      .expect(201);

    expect(res.body.id).toBe('id');
    expect(mockCreate.execute).toHaveBeenCalledTimes(1);
  });

  it('POST /classes -> 404 when instructor missing', async () => {
    mockGetSyllabus.execute.mockResolvedValue({ id: 'syllabus' });
    mockGetUserById.execute.mockRejectedValue(
      new NotFoundException('User not found'),
    );

    const res = await request(app.getHttpServer())
      .post('/classes')
      .send({
        code: 'C',
        startDate: '2026-03-01',
        endDate: '2026-06-01',
        startTime: '19:00',
        endTime: '22:00',
        daysOfWeek: [1, 3],
        capacity: 10,
        instructorId: 'missing',
        syllabusId: 'syllabus',
      })
      .expect(404);

    expect(res.body).toHaveProperty('statusCode', 404);
  });

  it('GET /classes/:id -> dashboard', async () => {
    mockGetDashboard.execute.mockResolvedValue({
      class: {
        id: 'id',
        code: 'C',
        startDate: new Date(),
        endDate: new Date(),
        startTime: '19:00',
        endTime: '22:00',
        daysOfWeek: [1],
        capacity: 10,
        status: 'PLANEJADA',
        instructorId: 'instructor',
        syllabusId: 'syllabus',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      progress: 10,
      instructorName: 'Instrutor Exemplo',
      instructor: {
        id: 'instructor',
        name: 'Instrutor Exemplo',
        email: 'instrutor@exemplo.com',
        isActive: true,
      },
      syllabusName: 'Ementa Exemplo',
    });

    const res = await request(app.getHttpServer())
      .get('/classes/id')
      .expect(200);

    expect(res.body.progress).toBe(10);
    expect(res.body.class.instructorName).toBe('Instrutor Exemplo');
    expect(res.body.class.syllabusName).toBe('Ementa Exemplo');
    expect(res.body.instructor).toEqual({
      id: 'instructor',
      name: 'Instrutor Exemplo',
      email: 'instrutor@exemplo.com',
      isActive: true,
    });
  });

  it('PUT /classes/:id -> update', async () => {
    mockGetUserById.execute.mockResolvedValue({});
    mockUpdate.execute.mockResolvedValue({
      id: 'id',
      code: 'C',
      startDate: new Date(),
      endDate: new Date(),
      startTime: '19:00',
      endTime: '22:00',
      daysOfWeek: [1, 3],
      capacity: 10,
      status: 'EM_ANDAMENTO',
      instructorId: 'instructor',
      syllabusId: 'syllabus',
      createdAt: new Date(),
      updatedAt: new Date(),
      room: 'Sala 1',
    });

    const res = await request(app.getHttpServer())
      .put('/classes/id')
      .send({ room: 'Sala 1', status: 'EM_ANDAMENTO' })
      .expect(200);

    expect(res.body.room).toBe('Sala 1');
  });

  it('PATCH /classes/:id/status -> update status', async () => {
    mockUpdateStatus.execute.mockResolvedValue({
      id: 'id',
      code: 'C',
      startDate: new Date(),
      endDate: new Date(),
      startTime: '19:00',
      endTime: '22:00',
      daysOfWeek: [1, 3],
      capacity: 10,
      status: 'EM_ANDAMENTO',
      instructorId: 'instructor',
      syllabusId: 'syllabus',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const res = await request(app.getHttpServer())
      .patch('/classes/id/status')
      .send({ status: 'EM_ANDAMENTO' })
      .expect(200);

    expect(res.body.status).toBe('EM_ANDAMENTO');
  });

  it('DELETE /classes/:id -> delete', async () => {
    mockDelete.execute.mockResolvedValue(undefined);

    await request(app.getHttpServer()).delete('/classes/id').expect(204);

    expect(mockDelete.execute).toHaveBeenCalledWith('id', false);
    expect(mockTransaction.run).toHaveBeenCalled();
  });

  it('DELETE /classes/:id?confirm=true -> delete confirmed', async () => {
    mockDelete.execute.mockResolvedValue(undefined);

    await request(app.getHttpServer())
      .delete('/classes/id?confirm=true')
      .expect(204);

    expect(mockDelete.execute).toHaveBeenCalledWith('id', true);
  });

  it('DELETE /classes/:id -> 409 keeps the confirmation message', async () => {
    const message =
      'Esta turma possui 3 diários de classe. Excluir a turma apagará todos esses registros permanentemente.';

    mockDelete.execute.mockRejectedValue(new ConflictException(message));

    const res = await request(app.getHttpServer())
      .delete('/classes/id')
      .expect(409);

    expect(res.body.message).toBe(message);
  });

  it('DELETE /classes/:id -> 404 when class is missing', async () => {
    mockDelete.execute.mockRejectedValue(
      new NotFoundException('Class not found'),
    );

    await request(app.getHttpServer()).delete('/classes/missing').expect(404);
  });
});
