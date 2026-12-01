import { GetInstructorDashboardService } from './get-instructor-dashboard.service';

describe('GetInstructorDashboardService', () => {
  it('deve retornar os KPIs do dashboard', async () => {
    const repository = {
      getDashboard: jest.fn().mockResolvedValue({
        activeClasses: 1,
        totalStudents: 20,
        journalsThisMonth: 0,
        averageAttendance: 91,
      }),
    } as any;

    const service = new GetInstructorDashboardService(repository);

    const result = await service.execute('user-id');

    expect(repository.getDashboard).toHaveBeenCalledWith('user-id');
    expect(result.activeClasses).toBe(1);
  });

  it('deve aceitar escopo opcional', async () => {
    const repository = {
      getDashboard: jest.fn().mockResolvedValue({
        activeClasses: 1,
        totalStudents: 20,
        journalsThisMonth: 0,
        averageAttendance: 91,
      }),
    } as any;

    const service = new GetInstructorDashboardService(repository);

    await service.execute();

    expect(repository.getDashboard).toHaveBeenCalledWith(undefined);
  });
});
