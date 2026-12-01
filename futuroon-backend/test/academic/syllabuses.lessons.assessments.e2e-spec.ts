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

describe('Syllabuses Lessons/Assessments (E2E)', () => {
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

  it('POST /syllabuses/:id/lessons -> create lesson', async () => {
    mockGet.execute.mockResolvedValue({ id: 'id' });
    mockAddLesson.execute.mockResolvedValue({
      id: 'lesson-id',
      title: 'A',
      description: 'D',
      duration: 2,
      order: 1,
      type: 'TEORICA',
      syllabusId: 'id',
    });

    const res = await request(app.getHttpServer())
      .post('/syllabuses/id/lessons')
      .send({ title: 'A', duration: 2, order: 1, type: 'TEORICA' })
      .expect(201);

    expect(res.body.id).toBe('lesson-id');
    expect(mockAddLesson.execute).toHaveBeenCalledWith('id', {
      title: 'A',
      description: undefined,
      duration: 2,
      order: 1,
      type: 'TEORICA',
    });
  });

  it('POST /syllabuses/:id/lessons -> 404 when syllabus missing', async () => {
    mockGet.execute.mockRejectedValue(
      new NotFoundException('Syllabus not found'),
    );

    const res = await request(app.getHttpServer())
      .post('/syllabuses/missing/lessons')
      .send({ title: 'A', duration: 2, order: 1, type: 'TEORICA' })
      .expect(404);

    expect(res.body).toHaveProperty('statusCode', 404);
  });

  it('POST /syllabuses/:id/assessments -> create assessment', async () => {
    mockGet.execute.mockResolvedValue({ id: 'id' });
    mockAddAssessment.execute.mockResolvedValue({
      id: 'assessment-id',
      title: 'Avaliacao',
      weight: 20,
      type: 'PROVA',
      syllabusId: 'id',
    });

    const res = await request(app.getHttpServer())
      .post('/syllabuses/id/assessments')
      .send({ title: 'Avaliacao', weight: 20, type: 'PROVA' })
      .expect(201);

    expect(res.body.id).toBe('assessment-id');
    expect(mockAddAssessment.execute).toHaveBeenCalledWith('id', {
      title: 'Avaliacao',
      weight: 20,
      type: 'PROVA',
    });
  });

  it('POST /syllabuses/:id/assessments -> 404 when syllabus missing', async () => {
    mockGet.execute.mockRejectedValue(
      new NotFoundException('Syllabus not found'),
    );

    const res = await request(app.getHttpServer())
      .post('/syllabuses/missing/assessments')
      .send({ title: 'Avaliacao', weight: 20, type: 'PROVA' })
      .expect(404);

    expect(res.body).toHaveProperty('statusCode', 404);
  });

  it('POST /syllabuses/:id/lessons -> 400 when invalid type', async () => {
    mockGet.execute.mockResolvedValue({ id: 'id' });

    const res = await request(app.getHttpServer())
      .post('/syllabuses/id/lessons')
      .send({ title: 'A', duration: 2, order: 1, type: 'INVALIDO' })
      .expect(400);

    expect(res.body).toHaveProperty('statusCode', 400);
  });

  it('POST /syllabuses/:id/assessments -> 400 when invalid type', async () => {
    mockGet.execute.mockResolvedValue({ id: 'id' });

    const res = await request(app.getHttpServer())
      .post('/syllabuses/id/assessments')
      .send({ title: 'Avaliacao', weight: 20, type: 'INVALIDO' })
      .expect(400);

    expect(res.body).toHaveProperty('statusCode', 400);
  });
});
