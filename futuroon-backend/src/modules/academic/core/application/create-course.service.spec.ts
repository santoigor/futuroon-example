import { CreateCourseService } from './create-course.service';

describe('CreateCourseService', () => {
  it('should call repo.create and return created course', async () => {
    const repoMock = { create: jest.fn() } as any;
    const svc = new CreateCourseService(repoMock);

    const course = { id: 1, name: 'Test', tags: [] };
    repoMock.create.mockResolvedValue(course);

    const result = await svc.execute({ name: 'Test' } as any);

    expect(repoMock.create).toHaveBeenCalledWith({ name: 'Test' });
    expect(result).toBe(course);
  });
});
