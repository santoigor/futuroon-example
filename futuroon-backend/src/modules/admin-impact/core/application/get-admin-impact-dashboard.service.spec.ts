import { GetAdminImpactDashboardService } from './get-admin-impact-dashboard.service';

describe('GetAdminImpactDashboardService', () => {
  it('deve delegar a busca do dashboard para o repositório', async () => {
    const repository = {
      getDashboard: jest.fn().mockResolvedValue({
        totalStudents: 100,
        completionRate: 30,
        dropoutRate: 12,
        totalHoursTaught: 400,
        classDistribution: { planned: 2, inProgress: 3, finished: 1 },
        team: { coordinators: 2, instructors: 8 },
        retentionVsDropout: [
          {
            month: '2026-01',
            activeEnrollments: 40,
            completedStudents: 7,
            dropoutStudents: 3,
          },
        ],
      }),
    } as any;

    const service = new GetAdminImpactDashboardService(repository);

    const result = await service.execute({
      courseId: BigInt(1),
      startDate: new Date('2026-01-01T00:00:00.000Z'),
      endDate: new Date('2026-12-31T23:59:59.999Z'),
    });

    expect(result.totalStudents).toBe(100);
    expect(repository.getDashboard).toHaveBeenCalledTimes(1);
  });
});
