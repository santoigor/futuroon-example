import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, CanActivate } from '@nestjs/common';
import request from 'supertest';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { AdminImpactController } from '../../src/modules/admin-impact/api/admin-impact.controller';
import { GetAdminImpactDashboardService } from '../../src/modules/admin-impact/core/application/get-admin-impact-dashboard.service';
import { GetInvestorReportService } from '../../src/modules/admin-impact/core/application/get-investor-report.service';

describe('Admin Impact Controller (E2E)', () => {
  let app: INestApplication;

  const mockDashboardService = { execute: jest.fn() };
  const mockInvestorReportService = { execute: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AdminImpactController],
      providers: [
        {
          provide: GetAdminImpactDashboardService,
          useValue: mockDashboardService,
        },
        {
          provide: GetInvestorReportService,
          useValue: mockInvestorReportService,
        },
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

  it('GET /admin/impact/dashboard -> deve retornar KPIs consolidados', async () => {
    mockDashboardService.execute.mockResolvedValue({
      totalStudents: 120,
      completionRate: 42.5,
      dropoutRate: 11.3,
      totalHoursTaught: 600,
      classDistribution: { planned: 3, inProgress: 4, finished: 2 },
      team: { coordinators: 2, instructors: 9 },
      retentionVsDropout: [
        {
          month: '2026-03',
          activeEnrollments: 40,
          completedStudents: 9,
          dropoutStudents: 3,
        },
      ],
    });

    const response = await request(app.getHttpServer())
      .get(
        '/admin/impact/dashboard?courseId=1&startDate=2026-01-01T00:00:00.000Z&endDate=2026-12-31T23:59:59.999Z',
      )
      .expect(200);

    expect(response.body.totalStudents).toBe(120);
    expect(mockDashboardService.execute).toHaveBeenCalledWith({
      courseId: BigInt(1),
      startDate: new Date('2026-01-01T00:00:00.000Z'),
      endDate: new Date('2026-12-31T23:59:59.999Z'),
    });
  });

  it('POST /admin/impact/reports/investor -> deve retornar apenas blocos solicitados', async () => {
    mockInvestorReportService.execute.mockResolvedValue({
      projectMetrics: {
        totalStudents: 120,
        completionRate: 42.5,
        dropoutRate: 11.3,
        totalHoursTaught: 600,
      },
      instructorPerformance: {
        team: { coordinators: 2, instructors: 9 },
      },
    });

    const response = await request(app.getHttpServer())
      .post('/admin/impact/reports/investor')
      .send({
        includeProjectMetrics: true,
        includeStudentMetrics: false,
        includeInstructorPerformance: true,
      })
      .expect(200);

    expect(response.body.projectMetrics.totalStudents).toBe(120);
    expect(response.body.studentMetrics).toBeUndefined();
    expect(mockInvestorReportService.execute).toHaveBeenCalledWith({
      courseId: undefined,
      startDate: undefined,
      endDate: undefined,
      includeProjectMetrics: true,
      includeStudentMetrics: false,
      includeInstructorPerformance: true,
    });
  });

  it('GET /admin/impact/dashboard -> deve validar query inválida', async () => {
    await request(app.getHttpServer())
      .get('/admin/impact/dashboard?startDate=invalid-date')
      .expect(400);
  });
});
