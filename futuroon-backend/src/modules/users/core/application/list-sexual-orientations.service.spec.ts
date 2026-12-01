import { Test, TestingModule } from '@nestjs/testing';
import { ListSexualOrientationsService } from './list-sexual-orientations.service';
import { ISexualOrientationRepository } from '../ports/sexual-orientation-repository.port';
import { SexualOrientation } from '../domain/sexual-orientation.entity';

describe('ListSexualOrientationsService', () => {
  let service: ListSexualOrientationsService;
  let repository: jest.Mocked<ISexualOrientationRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListSexualOrientationsService,
        {
          provide: ISexualOrientationRepository,
          useValue: {
            findAll: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ListSexualOrientationsService>(
      ListSexualOrientationsService,
    );
    repository = module.get(ISexualOrientationRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return a list of sexual orientations', async () => {
    // Arrange
    const expectedList = [
      new SexualOrientation({ id: 1, name: 'Heterossexual' }),
      new SexualOrientation({ id: 2, name: 'Homossexual' }),
    ];
    repository.findAll.mockResolvedValue(expectedList);

    // Act
    const result = await service.execute();

    // Assert
    expect(result).toEqual(expectedList);

    expect(repository.findAll).toHaveBeenCalledTimes(1);
  });
});
