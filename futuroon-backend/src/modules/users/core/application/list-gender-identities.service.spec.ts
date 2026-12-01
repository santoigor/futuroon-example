import { Test, TestingModule } from '@nestjs/testing';
import { ListGenderIdentitiesService } from './list-gender-identities.service';
import { IGenderIdentityRepository } from '../ports/gender-identity-repository.port';
import { GenderIdentity } from '../domain/gender-identity.entity';

describe('ListGenderIdentitiesService', () => {
  let service: ListGenderIdentitiesService;
  let repository: jest.Mocked<IGenderIdentityRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListGenderIdentitiesService,
        {
          provide: IGenderIdentityRepository,
          useValue: {
            findAll: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ListGenderIdentitiesService>(
      ListGenderIdentitiesService,
    );
    repository = module.get(IGenderIdentityRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return a list of gender identities', async () => {
    // Arrange
    const expectedList = [
      new GenderIdentity({ id: 1, name: 'Mulher Cisgênero' }),
      new GenderIdentity({ id: 2, name: 'Homem Transgênero' }),
    ];
    repository.findAll.mockResolvedValue(expectedList);

    // Act
    const result = await service.execute();

    // Assert
    expect(result).toEqual(expectedList);

    expect(repository.findAll).toHaveBeenCalledTimes(1);
  });
});
