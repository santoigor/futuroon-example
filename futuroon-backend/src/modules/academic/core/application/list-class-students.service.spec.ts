import { ListClassStudentsService } from './list-class-students.service';

describe('ListClassStudentsService', () => {
  it('should return students from repo', async () => {
    const repoMock = { listStudentsByClass: jest.fn() } as any;
    const svc = new ListClassStudentsService(repoMock);

    repoMock.listStudentsByClass.mockResolvedValue({ students: [] });

    const res = await svc.execute('class-id');

    expect(repoMock.listStudentsByClass).toHaveBeenCalledWith('class-id');
    expect(res.students).toHaveLength(0);
  });
});
