import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, CanActivate } from '@nestjs/common';
import request from 'supertest';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { MetricsController } from '../../src/modules/academic/api/metrics.controller';
import { ReportsController } from '../../src/modules/academic/api/reports.controller';
import { ClassesController } from '../../src/modules/academic/api/classes.controller';
import { GetDashboardMetricsService } from '../../src/modules/academic/core/application/get-dashboard-metrics.service';
import { GetDemographicsMetricsService } from '../../src/modules/academic/core/application/get-demographics-metrics.service';
import { ListRecentClassesService } from '../../src/modules/academic/core/application/list-recent-classes.service';
import { GetMonthlyClassReportService } from '../../src/modules/academic/core/application/get-monthly-class-report.service';
import { GetStudentCertificateReportService } from '../../src/modules/academic/core/application/get-student-certificate-report.service';
import { CreateClassService } from '../../src/modules/academic/core/application/create-class.service';
import { ListClassesService } from '../../src/modules/academic/core/application/list-classes.service';
import { GetClassDashboardService } from '../../src/modules/academic/core/application/get-class-dashboard.service';
import { UpdateClassService } from '../../src/modules/academic/core/application/update-class.service';
import { UpdateClassStatusService } from '../../src/modules/academic/core/application/update-class-status.service';
import { GetSyllabusService } from '../../src/modules/academic/core/application/get-syllabus.service';
import { ListClassesLookupService } from '../../src/modules/academic/core/application/list-class-lookup.service';
import { DeleteClassService } from '../../src/modules/academic/core/application/delete-class.service';
import { GetUserByIdService } from '../../src/modules/users/core/application/get-user-by-id.service';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';

describe('Metrics/Reports Controllers (E2E)', () => {
  let app: INestApplication;

  const mockDashboard = { execute: jest.fn() };
  const mockDemographics = { execute: jest.fn() };
  const mockRecentClasses = { execute: jest.fn() };
  const mockMonthlyClassReport = { execute: jest.fn() };
  const mockStudentCertificate = { execute: jest.fn() };
  const mockCreateClass = { execute: jest.fn() };
  const mockListClasses = { execute: jest.fn() };
  const mockGetClassDashboard = { execute: jest.fn() };
  const mockUpdateClass = { execute: jest.fn() };
  const mockUpdateClassStatus = { execute: jest.fn() };
  const mockGetSyllabus = { execute: jest.fn() };
  const mockGetUserById = { execute: jest.fn() };
  const mockListClassesLookup = { execute: jest.fn() };
  const mockDeleteClass = { execute: jest.fn() };
  const mockTransactionManager = { run: jest.fn((callback) => callback()) };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [MetricsController, ReportsController, ClassesController],
      providers: [
        { provide: GetDashboardMetricsService, useValue: mockDashboard },
        { provide: GetDemographicsMetricsService, useValue: mockDemographics },
        { provide: ListRecentClassesService, useValue: mockRecentClasses },
        {
          provide: GetMonthlyClassReportService,
          useValue: mockMonthlyClassReport,
        },
        {
          provide: GetStudentCertificateReportService,
          useValue: mockStudentCertificate,
        },
        { provide: CreateClassService, useValue: mockCreateClass },
        { provide: ListClassesService, useValue: mockListClasses },
        { provide: GetClassDashboardService, useValue: mockGetClassDashboard },
        { provide: UpdateClassService, useValue: mockUpdateClass },
        {
          provide: UpdateClassStatusService,
          useValue: mockUpdateClassStatus,
        },
        { provide: GetSyllabusService, useValue: mockGetSyllabus },
        { provide: GetUserByIdService, useValue: mockGetUserById },
        { provide: ListClassesLookupService, useValue: mockListClassesLookup },
        { provide: DeleteClassService, useValue: mockDeleteClass },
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

  it('GET /metrics/dashboard -> deve retornar KPIs', async () => {
    mockDashboard.execute.mockResolvedValue({
      classes: { total: 12, active: 8, planned: 4 },
      students: { total: 200, active: 150, dropout: 20 },
      instructors: 10,
      interestedStudents: 35,
    });

    const response = await request(app.getHttpServer())
      .get('/metrics/dashboard')
      .expect(200);

    expect(response.body.classes.total).toBe(12);
    expect(mockDashboard.execute).toHaveBeenCalledTimes(1);
  });

  it('GET /metrics/demographics -> deve retornar distribuição demográfica', async () => {
    mockDemographics.execute.mockResolvedValue({
      neighborhoods: [{ label: 'Centro', total: 30 }],
      genders: [{ label: 'Mulher cis', total: 20 }],
      ethnicities: [{ label: 'Parda', total: 15 }],
    });

    const response = await request(app.getHttpServer())
      .get('/metrics/demographics')
      .expect(200);

    expect(response.body.neighborhoods[0].label).toBe('Centro');
    expect(mockDemographics.execute).toHaveBeenCalledTimes(1);
  });

  it('GET /classes/recent -> deve retornar últimas turmas', async () => {
    mockRecentClasses.execute.mockResolvedValue([
      {
        id: 'class-1',
        code: 'TURMA-1',
        status: 'PLANEJADA',
        createdAt: new Date('2026-02-26T10:00:00.000Z'),
        syllabus: {
          id: 'syl-1',
          title: 'Ementa 1',
        },
      },
    ]);

    const response = await request(app.getHttpServer())
      .get('/classes/recent')
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].id).toBe('class-1');
    expect(mockRecentClasses.execute).toHaveBeenCalledWith(5);
  });

  it('GET /reports/classes/:id/monthly -> deve retornar relatório mensal', async () => {
    mockMonthlyClassReport.execute.mockResolvedValue({
      class: {
        id: 'class-1',
        code: 'TURMA-1',
        status: 'ATIVA',
        startDate: new Date('2026-05-01T00:00:00.000Z'),
        endDate: new Date('2026-07-01T00:00:00.000Z'),
        startTime: '19:00',
        endTime: '21:00',
      },
      syllabus: {
        id: 'syl-1',
        title: 'Ementa 1',
        description: null,
        totalHours: 40,
      },
      lessons: [],
      enrollments: [],
    });

    const response = await request(app.getHttpServer())
      .get('/reports/classes/class-1/monthly?year=2026&month=5')
      .expect(200);

    expect(response.body.class.id).toBe('class-1');
    expect(mockMonthlyClassReport.execute).toHaveBeenCalledWith(
      'class-1',
      2026,
      5,
    );
  });

  it('GET /reports/students/:id/certificate -> deve retornar dados de certificado', async () => {
    mockStudentCertificate.execute.mockResolvedValue({
      student: {
        id: 'student-1',
        name: 'Ana',
        socialName: null,
        email: 'ana@teste.com',
        status: 'MATRICULADO',
      },
      enrollment: {
        class: {
          id: 'class-1',
          code: 'TURMA-1',
        },
        course: {
          id: '12',
          name: 'Desenvolvimento Full Stack',
        },
        enrolledAt: new Date('2026-02-26T10:00:00.000Z'),
      },
    });

    const response = await request(app.getHttpServer())
      .get('/reports/students/student-1/certificate?type=ENROLLMENT')
      .expect(200);

    expect(response.body.student.id).toBe('student-1');
    expect(response.body.enrollment.class.code).toBe('TURMA-1');
    expect(response.body.enrollment.course.name).toBe(
      'Desenvolvimento Full Stack',
    );
    expect(mockStudentCertificate.execute).toHaveBeenCalledWith(
      'student-1',
      'ENROLLMENT',
    );
  });

  it('GET /reports/students/:id/certificate -> deve validar query inválida', async () => {
    await request(app.getHttpServer())
      .get('/reports/students/student-1/certificate?type=INVALID')
      .expect(400);
  });
});
