import { ListClassesLiteService } from './list-classes-lite.service';

describe('ListClassesLiteService', () => {
  it('deve retornar turmas em formato lite', async () => {
    const repository = {
      findLite: jest.fn().mockResolvedValue([
        {
          id: 'class-1',
          name: 'WEB-2026-01',
          course: 'Desenvolvimento Web',
        },
      ]),
    } as any;

    const service = new ListClassesLiteService(repository);

    const result = await service.execute();

    expect(repository.findLite).toHaveBeenCalledTimes(1);
    expect(result[0].name).toBe('WEB-2026-01');
  });
});
