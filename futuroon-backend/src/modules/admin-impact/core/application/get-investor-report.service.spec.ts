import { GetInvestorReportService } from './get-investor-report.service';

describe('GetInvestorReportService', () => {
  it('deve retornar apenas os blocos solicitados', async () => {
    const repository = {
      getDashboard: jest.fn().mockResolvedValue({
        totalStudents: 90,
        completionRate: 45,
        dropoutRate: 10,
        totalHoursTaught: 320,
        classDistribution: { planned: 1, inProgress: 2, finished: 3 },
        team: { coordinators: 2, instructors: 5 },
        retentionVsDropout: [
          {
            month: '2026-02',
            activeEnrollments: 20,
            completedStudents: 6,
            dropoutStudents: 2,
          },
        ],
      }),
    } as any;

    const service = new GetInvestorReportService(repository);

    const result = await service.execute({
      includeProjectMetrics: true,
      includeStudentMetrics: false,
      includeInstructorPerformance: true,
    });

    expect(result.projectMetrics?.totalStudents).toBe(90);
    expect(result.studentMetrics).toBeUndefined();
    expect(result.instructorPerformance?.team.instructors).toBe(5);
  });
});
