import { ListCourseTagsService } from './list-course-tags.service';

describe('ListCourseTagsService', () => {
  it('should return tags from repo', async () => {
    const repoMock = { findAll: jest.fn() } as any;
    const svc = new ListCourseTagsService(repoMock);

    repoMock.findAll.mockResolvedValue([{ id: 1, name: 'a' }]);

    const res = await svc.execute({ sortOrder: 'desc' });

    expect(repoMock.findAll).toHaveBeenCalledWith({ sortOrder: 'desc' });
    expect(res).toHaveLength(1);
  });
});
