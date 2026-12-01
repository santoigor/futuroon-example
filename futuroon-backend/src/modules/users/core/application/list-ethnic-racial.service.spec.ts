import { Test, TestingModule } from '@nestjs/testing';
import { ListEthnicRacialService } from './list-ethnic-racial.service';
import { IEthnicRacialRepository } from '../ports/ethnic-racial-repository.port';
import { EthnicRacial } from '../domain/ethnic-racial.entity';

describe('ListEthnicRacialService', () => {
  let service: ListEthnicRacialService;
  let repository: jest.Mocked<IEthnicRacialRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListEthnicRacialService,
        {
          provide: IEthnicRacialRepository,
          useValue: {
            findAll: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ListEthnicRacialService>(ListEthnicRacialService);
    repository = module.get(IEthnicRacialRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return a list of ethnic racial identities', async () => {
    // Arrange
    const expectedList = [
      new EthnicRacial({ id: 1, name: 'Branca' }),
      new EthnicRacial({ id: 2, name: 'Parda' }),
    ];
    repository.findAll.mockResolvedValue(expectedList);

    // Act
    const result = await service.execute();

    // Assert
    expect(result).toEqual(expectedList);

    expect(repository.findAll).toHaveBeenCalledTimes(1);
  });
});
