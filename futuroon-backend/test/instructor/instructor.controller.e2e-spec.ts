import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  INestApplication,
  NotFoundException,
} from '@nestjs/common';
import request from 'supertest';
import { AuthGuard } from '@nestjs/passport';

import { InstructorController } from '../../src/modules/instructor/api/instructor.controller';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';
import { GetInstructorDashboardService } from '../../src/modules/instructor/core/application/get-instructor-dashboard.service';
import { ListInstructorClassesService } from '../../src/modules/instructor/core/application/list-instructor-classes.service';
import { GetInstructorClassDetailsService } from '../../src/modules/instructor/core/application/get-instructor-class-details.service';
import { ListClassJournalsService } from '../../src/modules/instructor/core/application/list-class-journals.service';
import { ListClassAssessmentsService } from '../../src/modules/instructor/core/application/list-class-assessments.service';
import { ListAssessmentGradesService } from '../../src/modules/instructor/core/application/list-assessment-grades.service';
import { CreateClassJournalService } from '../../src/modules/instructor/core/application/create-class-journal.service';
import { GetClassJournalDetailsService } from '../../src/modules/instructor/core/application/get-class-journal-details.service';
import { CreateClassAssessmentService } from '../../src/modules/instructor/core/application/create-class-assessment.service';
import { CreateStudentGradesService } from '../../src/modules/instructor/core/application/create-student-grades.service';
import { InstructorAccessPolicy } from '../../src/modules/instructor/api/policies/instructor-access.policy';

describe('InstructorController (E2E)', () => {
  let app: INestApplication;

  const mockDashboardService = { execute: jest.fn() };
  const mockListClassesService = { execute: jest.fn() };
  const mockClassDetailsService = { execute: jest.fn() };
  const mockListAssessmentsService = { execute: jest.fn() };
  const mockListAssessmentGradesService = { execute: jest.fn() };
  const mockCreateJournalService = { execute: jest.fn() };
  const mockListClassJournalsService = { execute: jest.fn() };
  const mockJournalDetailsService = { execute: jest.fn() };
  const mockCreateAssessmentService = { execute: jest.fn() };
  const mockCreateStudentGradesService = { execute: jest.fn() };
  const mockInstructorAccessPolicy = {
    resolveScopedInstructorId: jest.fn(
      (user: { id: string; roles: string[] }) =>
        user.roles.includes('ADMIN') || user.roles.includes('COORDINATOR')
          ? undefined
          : user.id,
    ),
    ensureClassAccess: jest.fn(async () => undefined),
  };
  const mockTransactionManager = {
    run: jest.fn((callback: () => Promise<unknown>) => callback()),
  };

  const authGuardMock = {
    canActivate: (context: ExecutionContext) => {
      const req = context.switchToHttp().getRequest<{
        headers: Record<string, string | string[] | undefined>;
        user?: { id: string; roles: string[] };
      }>();
      const rawRoles = req.headers['x-user-roles'];
      const rolesString = Array.isArray(rawRoles)
        ? rawRoles.join(',')
        : (rawRoles ?? 'INSTRUTOR');
      req.user = {
        id: 'user-id',
        roles: rolesString
          .split(',')
          .map((role) => role.trim())
          .filter((role) => role.length > 0),
      };
      return true;
    },
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [InstructorController],
      providers: [
        {
          provide: GetInstructorDashboardService,
          useValue: mockDashboardService,
        },
        {
          provide: ListInstructorClassesService,
          useValue: mockListClassesService,
        },
        {
          provide: GetInstructorClassDetailsService,
          useValue: mockClassDetailsService,
        },
        {
          provide: ListClassJournalsService,
          useValue: mockListClassJournalsService,
        },
        {
          provide: ListClassAssessmentsService,
          useValue: mockListAssessmentsService,
        },
        {
          provide: ListAssessmentGradesService,
          useValue: mockListAssessmentGradesService,
        },
        {
          provide: CreateClassJournalService,
          useValue: mockCreateJournalService,
        },
        {
          provide: GetClassJournalDetailsService,
          useValue: mockJournalDetailsService,
        },
        {
          provide: CreateClassAssessmentService,
          useValue: mockCreateAssessmentService,
        },
        {
          provide: CreateStudentGradesService,
          useValue: mockCreateStudentGradesService,
        },
        {
          provide: InstructorAccessPolicy,
          useValue: mockInstructorAccessPolicy,
        },
        { provide: ITransactionManager, useValue: mockTransactionManager },
      ],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue(authGuardMock)
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalGuards(
      new (class implements CanActivate {
        canActivate(context: ExecutionContext): boolean {
          const req = context.switchToHttp().getRequest<{
            headers: Record<string, string | string[] | undefined>;
            user?: { id: string; roles: string[] };
          }>();
          const rawRoles = req.headers['x-user-roles'];
          const rolesString = Array.isArray(rawRoles)
            ? rawRoles.join(',')
            : (rawRoles ?? 'INSTRUTOR');
          req.user = {
            id: 'user-id',
            roles: rolesString
              .split(',')
              .map((role) => role.trim())
              .filter((role) => role.length > 0),
          };
          return true;
        }
      })(),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => jest.clearAllMocks());

  beforeEach(() => {
    mockClassDetailsService.execute.mockResolvedValue({
      id: 'class-id',
      code: 'WEB-01',
      status: 'EM_ANDAMENTO',
      startDate: new Date('2026-02-01T00:00:00.000Z'),
      endDate: new Date('2026-05-01T00:00:00.000Z'),
      syllabusId: 'syllabus-id',
      syllabusTitle: 'Syllabus',
      totalLessons: 10,
      taughtLessons: 2,
      lessons: [],
      students: [],
    });
    mockListClassJournalsService.execute.mockResolvedValue([]);
    mockJournalDetailsService.execute.mockResolvedValue({
      id: 'journal-id',
      classId: 'class-id',
      classCode: 'WEB-01',
      lessonId: 'lesson-id',
      lessonTitle: 'Aula 1',
      instructorId: 'user-id',
      date: new Date('2026-02-28T00:00:00.000Z'),
      type: 'TEORICA',
      content: 'Conteúdo',
      summary: 'Resumo',
      observations: 'Obs',
      attendancesCount: 1,
      createdAt: new Date('2026-02-28T10:00:00.000Z'),
      updatedAt: new Date('2026-02-28T10:05:00.000Z'),
      attendances: [
        {
          attendanceId: 'attendance-id',
          enrollmentId: 'enrollment-id',
          studentId: 'student-id',
          studentName: 'Maria Oliveira',
          studentEmail: 'maria@email.com',
          status: 'PRESENTE',
          justification: undefined,
        },
      ],
    });
  });

  it('GET /instructor/dashboard', async () => {
    mockDashboardService.execute.mockResolvedValue({
      activeClasses: 1,
      totalStudents: 20,
      journalsThisMonth: 0,
      averageAttendance: 91,
    });

    await request(app.getHttpServer()).get('/instructor/dashboard').expect(200);

    expect(mockDashboardService.execute).toHaveBeenCalledWith('user-id');
  });

  it('GET /instructor/classes', async () => {
    mockListClassesService.execute.mockResolvedValue([]);

    await request(app.getHttpServer())
      .get('/instructor/classes?status=EM_ANDAMENTO')
      .expect(200);

    expect(mockListClassesService.execute).toHaveBeenCalledWith({
      instructorId: 'user-id',
      status: 'EM_ANDAMENTO',
    });
  });

  it('GET /instructor/classes com coordinator usa escopo global', async () => {
    mockListClassesService.execute.mockResolvedValue([]);

    await request(app.getHttpServer())
      .get('/instructor/classes')
      .set('x-user-roles', 'COORDINATOR')
      .expect(200);

    expect(mockListClassesService.execute).toHaveBeenCalledWith({
      instructorId: undefined,
      status: undefined,
    });
  });

  it('GET /instructor/classes/:id', async () => {
    mockClassDetailsService.execute.mockResolvedValue({
      id: 'class-id',
      code: 'WEB-01',
      status: 'EM_ANDAMENTO',
      startDate: new Date('2026-02-01T00:00:00.000Z'),
      endDate: new Date('2026-05-01T00:00:00.000Z'),
      syllabusId: 'syllabus-id',
      syllabusTitle: 'Syllabus',
      totalLessons: 10,
      taughtLessons: 2,
      lessons: [],
      students: [],
    });

    const response = await request(app.getHttpServer())
      .get('/instructor/classes/class-id')
      .expect(200);

    expect(response.body.syllabusId).toBe('syllabus-id');
    expect(mockClassDetailsService.execute).toHaveBeenCalledWith({
      classId: 'class-id',
      instructorId: 'user-id',
    });
  });

  it('GET /instructor/classes/:id -> 404 quando turma não existe', async () => {
    mockClassDetailsService.execute.mockRejectedValueOnce(
      new NotFoundException('Turma não encontrada para o instrutor.'),
    );

    await request(app.getHttpServer())
      .get('/instructor/classes/class-not-found')
      .expect(404);
  });

  it('POST /instructor/classes/:id/journals', async () => {
    mockCreateJournalService.execute.mockResolvedValue({
      id: 'journal-id',
      classId: 'class-id',
      lessonId: 'lesson-id',
      instructorId: 'user-id',
      date: new Date('2026-02-28T00:00:00.000Z'),
      type: 'TEORICA',
      content: 'Conteúdo',
      summary: 'Resumo',
      observations: 'Obs',
      attendancesCount: 1,
      createdAt: new Date('2026-02-28T10:00:00.000Z'),
    });

    await request(app.getHttpServer())
      .post('/instructor/classes/class-id/journals')
      .send({
        lessonId: 'lesson-id',
        date: '2026-02-28',
        type: 'TEORICA',
        content: 'Conteúdo',
        summary: 'Resumo',
        observations: 'Obs',
        attendances: [
          {
            enrollmentId: 'enrollment-id',
            status: 'PRESENTE',
          },
        ],
      })
      .expect(201);

    expect(mockCreateJournalService.execute).toHaveBeenCalledTimes(1);
  });

  it('POST /instructor/classes/:id/journals -> 400 para payload inválido', async () => {
    mockCreateJournalService.execute.mockRejectedValue(
      new BadRequestException(
        'Já existe registro de presença para a combinação informada.',
      ),
    );

    await request(app.getHttpServer())
      .post('/instructor/classes/class-id/journals')
      .send({
        lessonId: 'lesson-id',
        date: '2026-02-28',
        type: 'TEORICA',
        content: 'Conteúdo',
        summary: 'Resumo',
        attendances: [
          {
            enrollmentId: 'enrollment-id',
            status: 'PRESENTE',
          },
        ],
      })
      .expect(400);
  });

  it('GET /instructor/classes/:id/journals', async () => {
    mockListClassJournalsService.execute.mockResolvedValue([
      {
        id: 'journal-id',
        classId: 'class-id',
        classCode: 'WEB-01',
        lessonId: 'lesson-id',
        lessonTitle: 'Aula 1',
        instructorId: 'user-id',
        date: new Date('2026-02-28T00:00:00.000Z'),
        type: 'TEORICA',
        summary: 'Resumo',
        attendancesCount: 1,
        createdAt: new Date('2026-02-28T10:00:00.000Z'),
      },
    ]);

    const response = await request(app.getHttpServer())
      .get('/instructor/classes/class-id/journals')
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].id).toBe('journal-id');
    expect(mockListClassJournalsService.execute).toHaveBeenCalledWith({
      classId: 'class-id',
      instructorId: 'user-id',
    });
  });

  it('GET /instructor/journals/:journalId', async () => {
    const response = await request(app.getHttpServer())
      .get('/instructor/journals/journal-id')
      .expect(200);

    expect(response.body.id).toBe('journal-id');
    expect(mockJournalDetailsService.execute).toHaveBeenCalledWith({
      journalId: 'journal-id',
      instructorId: 'user-id',
    });
  });

  it('POST /instructor/classes/:id/assessments', async () => {
    mockCreateAssessmentService.execute.mockResolvedValue({
      id: 'assessment-id',
      classId: 'class-id',
      title: 'Prova 1',
      type: 'PROVA',
      date: new Date('2026-02-28T00:00:00.000Z'),
      weight: 30,
      description: 'Desc',
      createdAt: new Date('2026-02-28T10:00:00.000Z'),
    });

    await request(app.getHttpServer())
      .post('/instructor/classes/class-id/assessments')
      .send({
        title: 'Prova 1',
        type: 'PROVA',
        date: '2026-02-28',
        weight: 30,
        description: 'Desc',
      })
      .expect(201);

    expect(mockCreateAssessmentService.execute).toHaveBeenCalledTimes(1);
  });

  it('POST /instructor/classes/:id/assessments -> 404 quando turma não existe', async () => {
    mockCreateAssessmentService.execute.mockRejectedValue(
      new NotFoundException('Turma não encontrada para avaliação.'),
    );

    await request(app.getHttpServer())
      .post('/instructor/classes/class-id/assessments')
      .send({
        title: 'Prova 1',
        type: 'PROVA',
        date: '2026-02-28',
        weight: 30,
      })
      .expect(404);
  });

  it('GET /instructor/classes/:id/lessons', async () => {
    mockClassDetailsService.execute.mockResolvedValue({
      id: 'class-id',
      code: 'WEB-01',
      status: 'EM_ANDAMENTO',
      startDate: new Date('2026-02-01T00:00:00.000Z'),
      endDate: new Date('2026-05-01T00:00:00.000Z'),
      syllabusId: 'syllabus-id',
      syllabusTitle: 'Syllabus',
      totalLessons: 10,
      taughtLessons: 2,
      lessons: [
        {
          id: 'lesson-1',
          title: 'Aula 1',
          order: 1,
          isTaught: true,
          taughtCount: 1,
        },
      ],
      students: [],
    });

    const response = await request(app.getHttpServer())
      .get('/instructor/classes/class-id/lessons')
      .expect(200);

    expect(response.body[0].alreadyTaught).toBe(true);
    expect(response.body[0].taughtCount).toBe(1);
  });

  it('GET /instructor/classes/:id/journals', async () => {
    mockListClassJournalsService.execute.mockResolvedValue([
      {
        id: 'journal-id',
        lessonId: 'lesson-id',
        lessonTitle: 'Aula 1',
        date: new Date('2026-02-28T00:00:00.000Z'),
        type: 'TEORICA',
        content: 'Conteúdo',
        summary: 'Resumo',
        observations: 'Obs',
        attendancesCount: 1,
        createdAt: new Date('2026-02-28T10:00:00.000Z'),
      },
    ]);

    const response = await request(app.getHttpServer())
      .get('/instructor/classes/class-id/journals')
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].lessonTitle).toBe('Aula 1');
  });

  it('GET /instructor/classes/:id/assessments', async () => {
    mockListAssessmentsService.execute.mockResolvedValue([
      {
        id: 'assessment-id',
        classId: 'class-id',
        title: 'Prova 1',
        type: 'PROVA',
        date: new Date('2026-02-28T00:00:00.000Z'),
        weight: 30,
        description: 'Desc',
        studentGradesCount: 3,
        createdAt: new Date('2026-02-28T10:00:00.000Z'),
      },
    ]);

    const response = await request(app.getHttpServer())
      .get('/instructor/classes/class-id/assessments')
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].studentGradesCount).toBe(3);
  });

  it('POST /instructor/assessments/:assessmentId/grades', async () => {
    mockCreateStudentGradesService.execute.mockResolvedValue([
      {
        id: 'grade-id',
        classAssessmentId: 'assessment-id',
        enrollmentId: 'enrollment-id',
        score: 88,
        feedback: 'Bom desempenho',
        createdAt: new Date('2026-03-01T10:00:00.000Z'),
      },
    ]);

    await request(app.getHttpServer())
      .post('/instructor/assessments/assessment-id/grades')
      .send({
        grades: [
          {
            enrollmentId: 'enrollment-id',
            score: 88,
            feedback: 'Bom desempenho',
          },
        ],
      })
      .expect(201);

    expect(mockCreateStudentGradesService.execute).toHaveBeenCalledWith({
      assessmentId: 'assessment-id',
      grades: [
        {
          enrollmentId: 'enrollment-id',
          score: 88,
          feedback: 'Bom desempenho',
        },
      ],
      instructorId: 'user-id',
    });
  });

  it('GET /instructor/assessments/:assessmentId/grades', async () => {
    mockListAssessmentGradesService.execute.mockResolvedValue([
      {
        id: 'grade-id',
        classAssessmentId: 'assessment-id',
        enrollmentId: 'enrollment-id',
        studentId: 'student-id',
        studentName: 'Maria Oliveira',
        studentEmail: 'maria@email.com',
        score: 88,
        feedback: 'Bom desempenho',
        createdAt: new Date('2026-03-01T10:00:00.000Z'),
      },
    ]);

    const response = await request(app.getHttpServer())
      .get('/instructor/assessments/assessment-id/grades')
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].studentName).toBe('Maria Oliveira');
  });
});
