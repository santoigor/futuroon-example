import { ListRecentClassesService } from './list-recent-classes.service';

describe('ListRecentClassesService', () => {
  it('deve listar turmas recentes com limite padrão', async () => {
    const repoMock = {
      listRecentClasses: jest.fn().mockResolvedValue([
        {
          id: 'class-1',
          code: 'TURMA-1',
          status: 'PLANEJADA',
          createdAt: new Date(),
          syllabus: { id: 'syl-1', title: 'Ementa 1' },
        },
      ]),
    } as any;

    const service = new ListRecentClassesService(repoMock);

    const result = await service.execute();

    expect(result).toHaveLength(1);
    expect(repoMock.listRecentClasses).toHaveBeenCalledWith(5);
  });
});
