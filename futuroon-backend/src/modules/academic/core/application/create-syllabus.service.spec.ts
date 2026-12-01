import { CreateSyllabusService } from './create-syllabus.service';

describe('CreateSyllabusService', () => {
  it('should create syllabus via repo', async () => {
    const repoMock = { create: jest.fn() } as any;
    const svc = new CreateSyllabusService(repoMock);

    repoMock.create.mockResolvedValue({ id: 'id', title: 'A' });

    const res = await svc.execute({
      title: 'A',
      totalHours: 10,
      objectives: [],
      courseId: 1,
      lessons: [],
    });

    expect(repoMock.create).toHaveBeenCalledTimes(1);
    expect(res.id).toBe('id');
  });
});
