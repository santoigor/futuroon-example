import { NotFoundException } from '@nestjs/common';
import { GetMonthlyClassReportService } from './get-monthly-class-report.service';

describe('GetMonthlyClassReportService', () => {
  it('deve retornar relatório mensal quando turma existir', async () => {
    const repoMock = {
      getMonthlyClassReport: jest.fn().mockResolvedValue({
        class: {
          id: 'class-1',
          code: 'TURMA-1',
          status: 'ATIVA',
          startDate: new Date(),
          endDate: new Date(),
          startTime: '19:00',
          endTime: '21:00',
        },
        syllabus: {
          id: 'syl-1',
          title: 'Ementa',
          description: null,
          totalHours: 40,
        },
        lessons: [],
        enrollments: [],
      }),
    } as any;

    const service = new GetMonthlyClassReportService(repoMock);

    const result = await service.execute('class-1', 2026, 5);

    expect(result.class.id).toBe('class-1');
    expect(repoMock.getMonthlyClassReport).toHaveBeenCalledWith(
      'class-1',
      2026,
      5,
    );
  });

  it('deve lançar NotFoundException quando turma não existir', async () => {
    const repoMock = {
      getMonthlyClassReport: jest.fn().mockResolvedValue(null),
    } as any;

    const service = new GetMonthlyClassReportService(repoMock);

    await expect(service.execute('missing', 2026, 5)).rejects.toThrow(
      NotFoundException,
    );
  });
});
