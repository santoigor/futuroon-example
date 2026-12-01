import { Test, TestingModule } from '@nestjs/testing';
import { ListEducationalLevelsService } from './list-educational-levels.service';
import { IEducationalLevelRepository } from '../ports/educational-level-repository.port';
import { EducationalLevel } from '../domain/educational-level.entity';

describe('ListEducationalLevelsService', () => {
  let service: ListEducationalLevelsService;
  let repository: jest.Mocked<IEducationalLevelRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListEducationalLevelsService,
        {
          provide: IEducationalLevelRepository,
          useValue: {
            findAll: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ListEducationalLevelsService>(
      ListEducationalLevelsService,
    );
    repository = module.get(IEducationalLevelRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return a list of educational levels', async () => {
    const expectedList = [
      new EducationalLevel({ id: 1, level: 'Fundamental Completo' }),
      new EducationalLevel({ id: 2, level: 'Médio Completo' }),
    ];
    repository.findAll.mockResolvedValue(expectedList);

    const result = await service.execute();

    expect(result).toEqual(expectedList);
    expect(repository.findAll).toHaveBeenCalledTimes(1);
  });
});
