import { ListCourseLookupService } from './list-course-lookup.service';

describe('ListCourseLookupService', () => {
  it('should return courses from repo', async () => {
    const repoMock = { findAll: jest.fn() } as any;
    const svc = new ListCourseLookupService(repoMock);

    repoMock.findAll.mockResolvedValue([{ id: 1, name: 'A' }]);

    const res = await svc.execute({ sortOrder: 'asc' });

    expect(repoMock.findAll).toHaveBeenCalledWith({ sortOrder: 'asc' });
    expect(res).toHaveLength(1);
  });
});
