import { ListCoursesService } from './list-courses.service';

describe('ListCoursesService', () => {
  it('should return list from repo', async () => {
    const repoMock = { findAll: jest.fn() } as any;
    const svc = new ListCoursesService(repoMock);

    repoMock.findAll.mockResolvedValue([{ id: 1, name: 'A' }]);

    const res = await svc.execute({ sortOrder: 'desc' });

    expect(repoMock.findAll).toHaveBeenCalledWith({ sortOrder: 'desc' });
    expect(res).toHaveLength(1);
  });
});
