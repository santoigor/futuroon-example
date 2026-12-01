import { GetClassDashboardService } from './get-class-dashboard.service';
import { NotFoundException } from '@nestjs/common';

describe('GetClassDashboardService', () => {
  it('should return class with progress', async () => {
    const repoMock = { findDashboardById: jest.fn() } as any;
    const svc = new GetClassDashboardService(repoMock);

    const now = new Date();
    const start = new Date(now.getTime() - 1000);
    const end = new Date(now.getTime() + 1000);

    const item = {
      id: 'id',
      code: 'C',
      startDate: start,
      endDate: end,
      startTime: '19:00',
      endTime: '22:00',
      daysOfWeek: [1],
      capacity: 10,
      status: 'PLANEJADA',
      instructorId: 'instructor',
      syllabusId: 'syllabus',
    };

    const instructor = {
      id: 'instructor',
      name: 'Instrutor Exemplo',
      email: 'instrutor@exemplo.com',
      isActive: true,
    };

    repoMock.findDashboardById.mockResolvedValue({
      class: item,
      instructorName: 'Instrutor Exemplo',
      instructor,
      syllabusName: 'Ementa Exemplo',
    });

    const res = await svc.execute('id');
    expect(res.class).toBe(item);
    expect(res.progress).toBeGreaterThanOrEqual(0);
    expect(res.instructorName).toBe('Instrutor Exemplo');
    expect(res.instructor).toEqual(instructor);
    expect(res.syllabusName).toBe('Ementa Exemplo');
  });

  it('should throw when missing', async () => {
    const repoMock = { findDashboardById: jest.fn() } as any;
    const svc = new GetClassDashboardService(repoMock);

    repoMock.findDashboardById.mockResolvedValue(null);

    await expect(svc.execute('id')).rejects.toThrow(NotFoundException);
  });
});
