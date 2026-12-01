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

import { ClassEnrollmentsController } from '../../src/modules/academic/api/class-enrollments.controller';
import { ListClassStudentsService } from '../../src/modules/academic/core/application/list-class-students.service';
import { EnrollStudentInClassService } from '../../src/modules/academic/core/application/enroll-student-in-class.service';
import { CancelEnrollmentService } from '../../src/modules/academic/core/application/cancel-enrollment.service';
import { EnsureClassExistsService } from '../../src/modules/academic/core/application/ensure-class-exists.service';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';

describe('Class Enrollments Controller (E2E)', () => {
  let app: INestApplication;

  const mockList = { execute: jest.fn() };
  const mockEnroll = { execute: jest.fn() };
  const mockCancel = { execute: jest.fn() };
  const mockEnsureClassExists = { execute: jest.fn() };
  const mockTransaction = { run: jest.fn((callback) => callback()) };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [ClassEnrollmentsController],
      providers: [
        { provide: ListClassStudentsService, useValue: mockList },
        { provide: EnrollStudentInClassService, useValue: mockEnroll },
        { provide: CancelEnrollmentService, useValue: mockCancel },
        { provide: EnsureClassExistsService, useValue: mockEnsureClassExists },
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

  it('GET /classes/:id/students -> list', async () => {
    mockEnsureClassExists.execute.mockResolvedValue(undefined);
    mockList.execute.mockResolvedValue({ students: [] });

    const res = await request(app.getHttpServer())
      .get('/classes/class/students')
      .expect(200);

    expect(res.body.students).toHaveLength(0);
  });

  it('GET /classes/:id/students -> 404 when missing class', async () => {
    mockEnsureClassExists.execute.mockRejectedValue(
      new NotFoundException('Class not found'),
    );

    const res = await request(app.getHttpServer())
      .get('/classes/missing/students')
      .expect(404);

    expect(res.body).toHaveProperty('statusCode', 404);
  });

  it('POST /classes/:id/enroll -> enroll', async () => {
    mockEnsureClassExists.execute.mockResolvedValue(undefined);
    mockEnroll.execute.mockResolvedValue({ id: 'enrollment' });

    await request(app.getHttpServer())
      .post('/classes/class/enroll')
      .send({ studentId: 'student' })
      .expect(201);

    expect(mockEnroll.execute).toHaveBeenCalledWith({
      classId: 'class',
      studentId: 'student',
    });
  });

  it('POST /classes/:id/enroll -> 400 when missing studentId', async () => {
    mockEnsureClassExists.execute.mockResolvedValue(undefined);

    const res = await request(app.getHttpServer())
      .post('/classes/class/enroll')
      .send({})
      .expect(400);

    expect(res.body).toHaveProperty('statusCode', 400);
  });

  it('DELETE /classes/:id/enroll/:studentId -> cancel', async () => {
    mockCancel.execute.mockResolvedValue(undefined);

    await request(app.getHttpServer())
      .delete('/classes/class/enroll/student')
      .expect(204);

    expect(mockCancel.execute).toHaveBeenCalledWith('student', 'class');
  });
});
