import { IClassRepository } from '../ports/class-repository.port';
import { ListClassesLookupService } from './list-class-lookup.service';

describe('ListClassesLookupService', () => {
  let service: ListClassesLookupService;
  let repoMock: jest.Mocked<Pick<IClassRepository, 'findAllLookup'>>;

  beforeEach(() => {
    repoMock = {
      findAllLookup: jest.fn(),
    } as jest.Mocked<Pick<IClassRepository, 'findAllLookup'>>;

    service = new ListClassesLookupService(
      repoMock as unknown as IClassRepository,
    );
  });

  it('deve retornar uma lista de turmas para lookup do repositório', async () => {
    const mockClasses = [
      { id: 'uuid-1', code: 'CLASS-001' },
      { id: 'uuid-2', code: 'CLASS-002' },
    ];
    repoMock.findAllLookup.mockResolvedValue(mockClasses);

    const result = await service.execute();

    expect(repoMock.findAllLookup).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockClasses);
    expect(result).toHaveLength(2);
    expect(result[0].code).toBe('CLASS-001');
  });

  it('deve retornar um array vazio se o repositório não encontrar nada', async () => {
    repoMock.findAllLookup.mockResolvedValue([]);

    const result = await service.execute();

    expect(result).toEqual([]);
    expect(result).toHaveLength(0);
  });
});
