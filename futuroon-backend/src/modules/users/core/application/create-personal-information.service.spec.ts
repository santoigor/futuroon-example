import { Test, TestingModule } from '@nestjs/testing';
import { CreatePersonalInformationService } from './create-personal-information.service';
import { IPersonalInformationRepository } from '../ports/personal-information-repository.port';
import { CreatePersonalInformationDto } from './dtos/create-personal-information.dto';
import { PersonalInformation } from '../domain/personal-information.entity';

describe('CreatePersonalInformationService', () => {
  let service: CreatePersonalInformationService;
  let repository: jest.Mocked<IPersonalInformationRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreatePersonalInformationService,
        {
          provide: IPersonalInformationRepository,
          useValue: {
            create: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CreatePersonalInformationService>(
      CreatePersonalInformationService,
    );
    repository = module.get(IPersonalInformationRepository);
  });

  it('should create personal information successfully linking the address ID', async () => {
    // Arrange
    const addressId = 'addr-uuid';

    const dto: CreatePersonalInformationDto = {
      cpf: '123.456.789-00',
      addressId: addressId,
    };

    // Mock response
    repository.create.mockImplementation(async (entity) => {
      return new PersonalInformation({
        ...entity, // assuming entity here is well formed
        id: '1',
        cpf: entity.cpf,
        addressId: entity.addressId,
      });
    });

    // Act
    const result = await service.execute(dto);

    // Assert
    expect(repository.create).toHaveBeenCalled();
    expect(result.addressId).toBe(addressId);
    expect(result.id).toBeDefined();
  });
});
