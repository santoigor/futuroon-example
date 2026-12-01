import { CreateCourseTagService } from './create-course-tag.service';

describe('CreateCourseTagService', () => {
  it('should create tag via repo', async () => {
    const repoMock = { create: jest.fn() } as any;
    const svc = new CreateCourseTagService(repoMock);

    const tag = { id: 1, nome: 't' };
    repoMock.create.mockResolvedValue(tag);

    const res = await svc.execute({ nome: 't' } as any);
    expect(repoMock.create).toHaveBeenCalledWith({ nome: 't' });
    expect(res).toBe(tag);
  });
});
