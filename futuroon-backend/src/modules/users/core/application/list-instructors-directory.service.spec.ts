import { ListInstructorsDirectoryService } from './list-instructors-directory.service';

describe('ListInstructorsDirectoryService', () => {
  it('should forward the filters to the repository', async () => {
    const repoMock = { findInstructorDirectory: jest.fn() } as any;
    const svc = new ListInstructorsDirectoryService(repoMock);

    const result = {
      items: [{ id: 'id', name: 'Instrutor' }],
      total: 1,
      summary: { total: 1, active: 1, withClasses: 0 },
    };
    repoMock.findInstructorDirectory.mockResolvedValue(result);

    const filters = { page: 0, pageSize: 10, search: 'maria', status: true };
    const res = await svc.execute(filters);

    expect(repoMock.findInstructorDirectory).toHaveBeenCalledWith(filters);
    expect(res).toBe(result);
  });
});
