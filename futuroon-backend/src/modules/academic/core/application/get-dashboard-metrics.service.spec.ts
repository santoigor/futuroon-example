import { GetDashboardMetricsService } from './get-dashboard-metrics.service';

describe('GetDashboardMetricsService', () => {
  it('deve retornar métricas consolidadas', async () => {
    const repoMock = {
      getDashboardMetrics: jest.fn().mockResolvedValue({
        classes: { total: 10, active: 7, planned: 3 },
        students: { total: 200, active: 150, dropout: 20 },
        instructors: 12,
        interestedStudents: 33,
      }),
    } as any;

    const service = new GetDashboardMetricsService(repoMock);

    const result = await service.execute();

    expect(result.classes.total).toBe(10);
    expect(result.students.active).toBe(150);
    expect(repoMock.getDashboardMetrics).toHaveBeenCalledTimes(1);
  });
});
