import { ListClassesService } from './list-classes.service';

describe('ListClassesService', () => {
  it('should return result from repo', async () => {
    const repoMock = { findAll: jest.fn() } as any;
    const svc = new ListClassesService(repoMock);

    repoMock.findAll.mockResolvedValue({ data: [], total: 0 });

    const res = await svc.execute({ page: 0, pageSize: 10 });

    expect(repoMock.findAll).toHaveBeenCalledTimes(1);
    expect(res.total).toBe(0);
  });
});
