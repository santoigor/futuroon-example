import { CreateClassService } from './create-class.service';
import { ClassStatus } from '../domain/enums/class-status.enum';

describe('CreateClassService', () => {
  it('should create class via repo', async () => {
    const repoMock = { create: jest.fn() } as any;
    const svc = new CreateClassService(repoMock);

    repoMock.create.mockResolvedValue({ id: 'id', code: 'C' });

    const res = await svc.execute({
      code: 'C',
      startDate: new Date('2026-03-01'),
      endDate: new Date('2026-06-01'),
      startTime: '19:00',
      endTime: '22:00',
      daysOfWeek: [1, 3, 5],
      capacity: 10,
      status: ClassStatus.PLANEJADA,
      instructorId: 'instructor',
      syllabusId: 'syllabus',
    });

    expect(repoMock.create).toHaveBeenCalledTimes(1);
    expect(res.id).toBe('id');
  });
});
