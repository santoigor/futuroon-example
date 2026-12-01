import { ListSyllabusLookupService } from './list-syllabus-lookup.service';

describe('ListSyllabusLookupService', () => {
  it('should return syllabuses from repo', async () => {
    const repoMock = { findAllLookup: jest.fn() } as any;
    const svc = new ListSyllabusLookupService(repoMock);

    repoMock.findAllLookup.mockResolvedValue([
      { id: 'id', title: 'A', courseName: 'Curso A' },
    ]);

    const res = await svc.execute();

    expect(repoMock.findAllLookup).toHaveBeenCalledTimes(1);
    expect(res).toHaveLength(1);
  });
});
