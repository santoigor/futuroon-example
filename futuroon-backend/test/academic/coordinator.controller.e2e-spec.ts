import { Test, TestingModule } from '@nestjs/testing';
import { CanActivate, INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { CoordinatorController } from '../../src/modules/academic/api/coordinator.controller';
import { GetDashboardMetricsService } from '../../src/modules/academic/core/application/get-dashboard-metrics.service';
import { ListRecentClassesService } from '../../src/modules/academic/core/application/list-recent-classes.service';
import { ListClassesLiteService } from '../../src/modules/academic/core/application/list-classes-lite.service';

describe('CoordinatorController (E2E)', () => {
  let app: INestApplication;

  const mockDashboardService = { execute: jest.fn() };
  const mockRecentClassesService = { execute: jest.fn() };
  const mockListClassesLiteService = { execute: jest.fn() };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [CoordinatorController],
      providers: [
        { provide: GetDashboardMetricsService, useValue: mockDashboardService },
        {
          provide: ListRecentClassesService,
          useValue: mockRecentClassesService,
        },
        {
          provide: ListClassesLiteService,
          useValue: mockListClassesLiteService,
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

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('GET /coordinator/dashboard', async () => {
    mockDashboardService.execute.mockResolvedValue({
      classes: { total: 6, active: 4, planned: 2 },
      students: { total: 120, active: 90, dropout: 10 },
      instructors: 8,
      interestedStudents: 24,
    });
    mockRecentClassesService.execute.mockResolvedValue([
      {
        id: 'class-1',
        code: 'WEB-2026-01',
        status: 'EM_ANDAMENTO',
        createdAt: new Date('2026-02-01T00:00:00.000Z'),
        syllabus: {
          id: 'syllabus-1',
          title: 'Introdução ao Backend',
        },
      },
    ]);

    const response = await request(app.getHttpServer())
      .get('/coordinator/dashboard')
      .expect(200);

    expect(response.body.totalStudents).toBe(120);
    expect(mockRecentClassesService.execute).toHaveBeenCalledWith(5);
  });

  it('GET /coordinator/classes/lite', async () => {
    mockListClassesLiteService.execute.mockResolvedValue([
      {
        id: 'class-1',
        name: 'WEB-2026-01',
        course: 'Desenvolvimento Web',
      },
    ]);

    const response = await request(app.getHttpServer())
      .get('/coordinator/classes/lite')
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].course).toBe('Desenvolvimento Web');
  });
});
