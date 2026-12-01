import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
  CanActivate,
  NotFoundException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import request from 'supertest';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';

import { SyllabusesController } from '../../src/modules/academic/api/syllabuses.controller';
import { CreateSyllabusService } from '../../src/modules/academic/core/application/create-syllabus.service';
import { ListSyllabusesService } from '../../src/modules/academic/core/application/list-syllabuses.service';
import { GetSyllabusService } from '../../src/modules/academic/core/application/get-syllabus.service';
import { GetCourseService } from '../../src/modules/academic/core/application/get-course.service';
import { UpdateSyllabusService } from '../../src/modules/academic/core/application/update-syllabus.service';
import { DeleteSyllabusService } from '../../src/modules/academic/core/application/delete-syllabus.service';
import { AddLessonService } from '../../src/modules/academic/core/application/add-lesson.service';
import { AddAssessmentService } from '../../src/modules/academic/core/application/add-assessment.service';
import { ListSyllabusLookupService } from '../../src/modules/academic/core/application/list-syllabus-lookup.service';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';

describe('Syllabuses Controller (E2E)', () => {
  let app: INestApplication;

  const mockCreate = { execute: jest.fn() };
  const mockList = { execute: jest.fn() };
  const mockGet = { execute: jest.fn() };
  const mockGetCourse = { execute: jest.fn() };
  const mockUpdate = { execute: jest.fn() };
  const mockDelete = { execute: jest.fn() };
  const mockAddLesson = { execute: jest.fn() };
  const mockAddAssessment = { execute: jest.fn() };
  const mockLookup = { execute: jest.fn() };
  const mockTransaction = {
    run: jest.fn((callback) => callback()),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [SyllabusesController],
      providers: [
        { provide: CreateSyllabusService, useValue: mockCreate },
        { provide: ListSyllabusesService, useValue: mockList },
        { provide: GetSyllabusService, useValue: mockGet },
        { provide: GetCourseService, useValue: mockGetCourse },
        { provide: UpdateSyllabusService, useValue: mockUpdate },
        { provide: DeleteSyllabusService, useValue: mockDelete },
        { provide: AddLessonService, useValue: mockAddLesson },
        { provide: AddAssessmentService, useValue: mockAddAssessment },
        { provide: ListSyllabusLookupService, useValue: mockLookup },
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

  it('POST /syllabuses -> create', async () => {
    const created = {
      id: 'id',
      title: 'A',
      description: 'D',
      totalHours: 10,
      objectives: ['X'],
      courseId: 1,
      lessons: [],
      assessments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockCreate.execute.mockResolvedValue(created);
    mockGetCourse.execute.mockResolvedValue({ id: 1 });

    const res = await request(app.getHttpServer())
      .post('/syllabuses')
      .send({
        title: 'A',
        description: 'D',
        totalHours: 10,
        objectives: ['X'],
        courseId: 1,
        lessons: [],
      })
      .expect(201);

    expect(res.body.id).toBe('id');
    expect(mockGetCourse.execute).toHaveBeenCalledWith(1);
    expect(mockCreate.execute).toHaveBeenCalledTimes(1);
  });

  it('POST /syllabuses -> 404 when course missing', async () => {
    mockGetCourse.execute.mockRejectedValue(
      new NotFoundException('Course not found'),
    );

    const res = await request(app.getHttpServer())
      .post('/syllabuses')
      .send({
        title: 'A',
        description: 'D',
        totalHours: 10,
        objectives: ['X'],
        courseId: 999,
      })
      .expect(404);

    expect(res.body).toHaveProperty('statusCode', 404);
  });

  it('GET /syllabuses -> list', async () => {
    mockList.execute.mockResolvedValue({ data: [], total: 0 });

    const res = await request(app.getHttpServer())
      .get('/syllabuses')
      .expect(200);

    expect(res.body.total).toBe(0);
    expect(mockList.execute).toHaveBeenCalledWith({
      page: 0,
      pageSize: 10,
      title: undefined,
      courseId: undefined,
      sortOrder: 'desc',
    });
  });

  it('GET /syllabuses -> list with filters', async () => {
    mockList.execute.mockResolvedValue({ data: [], total: 0 });

    await request(app.getHttpServer())
      .get('/syllabuses?title=Front&courseId=2&page=1&pageSize=5&sortOrder=asc')
      .expect(200);

    expect(mockList.execute).toHaveBeenCalledWith({
      page: 1,
      pageSize: 5,
      title: 'Front',
      courseId: 2,
      sortOrder: 'asc',
    });
  });

  it('GET /syllabuses/lookup -> list', async () => {
    mockLookup.execute.mockResolvedValue([
      { id: 'id', title: 'A', course: { id: 11, name: 'Curso A' } },
    ]);

    const res = await request(app.getHttpServer())
      .get('/syllabuses/lookup')
      .expect(200);

    expect(res.body).toEqual([
      { id: 'id', title: 'A', course: { id: 11, name: 'Curso A' } },
    ]);
  });

  it('GET /syllabuses/:id -> get', async () => {
    const item = {
      id: 'id',
      title: 'A',
      description: 'D',
      totalHours: 10,
      objectives: ['X'],
      courseId: 1,
      lessons: [],
      assessments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockGet.execute.mockResolvedValue(item);

    const res = await request(app.getHttpServer())
      .get('/syllabuses/id')
      .expect(200);

    expect(res.body.id).toBe('id');
    expect(mockGet.execute).toHaveBeenCalledWith('id');
  });

  it('PUT /syllabuses/:id -> update', async () => {
    const item = {
      id: 'id',
      title: 'B',
      description: 'D',
      totalHours: 10,
      objectives: ['X'],
      courseId: 1,
      lessons: [],
      assessments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockUpdate.execute.mockResolvedValue(item);

    const res = await request(app.getHttpServer())
      .put('/syllabuses/id')
      .send({ title: 'B' })
      .expect(200);

    expect(res.body.title).toBe('B');
    expect(mockUpdate.execute).toHaveBeenCalledWith('id', {
      title: 'B',
      description: undefined,
      totalHours: undefined,
      objectives: undefined,
      courseId: undefined,
      lessons: undefined,
    });
  });

  it('PUT /syllabuses/:id -> update including lessons', async () => {
    const item = {
      id: 'id',
      title: 'B',
      description: 'D',
      totalHours: 10,
      objectives: ['X'],
      courseId: 1,
      lessons: [
        {
          id: 'lesson-id',
          title: 'Aula 1',
          description: 'Desc',
          duration: 2,
          order: 1,
          type: 'TEORICA',
          syllabusId: 'id',
        },
      ],
      assessments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockUpdate.execute.mockResolvedValue(item);

    await request(app.getHttpServer())
      .put('/syllabuses/id')
      .send({
        lessons: [
          {
            title: 'Aula 1',
            description: 'Desc',
            duration: 2,
            order: 1,
            type: 'TEORICA',
          },
        ],
      })
      .expect(200);

    expect(mockUpdate.execute).toHaveBeenCalledWith('id', {
      title: undefined,
      description: undefined,
      totalHours: undefined,
      objectives: undefined,
      courseId: undefined,
      lessons: [
        {
          title: 'Aula 1',
          description: 'Desc',
          duration: 2,
          order: 1,
          type: 'TEORICA',
        },
      ],
    });
  });

  it('PUT /syllabuses/:id -> update including courseId', async () => {
    const item = {
      id: 'id',
      title: 'B',
      description: 'D',
      totalHours: 10,
      objectives: ['X'],
      courseId: 2,
      lessons: [],
      assessments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockGetCourse.execute.mockResolvedValue({ id: 2 });
    mockUpdate.execute.mockResolvedValue(item);

    await request(app.getHttpServer())
      .put('/syllabuses/id')
      .send({ courseId: 2 })
      .expect(200);

    expect(mockGetCourse.execute).toHaveBeenCalledWith(2);
    expect(mockUpdate.execute).toHaveBeenCalledWith('id', {
      title: undefined,
      description: undefined,
      totalHours: undefined,
      objectives: undefined,
      courseId: 2,
      lessons: undefined,
    });
  });

  it('DELETE /syllabuses/:id -> delete', async () => {
    mockDelete.execute.mockResolvedValue(undefined);

    await request(app.getHttpServer()).delete('/syllabuses/id').expect(204);
    expect(mockDelete.execute).toHaveBeenCalledWith('id');
  });
});
