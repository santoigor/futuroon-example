import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { GetPersonalInformationService } from './get-personal-information.service';
import { IPersonalInformationRepository } from '../ports/personal-information-repository.port';
import { PersonalInformation } from '../domain/personal-information.entity';
import { Address } from '../domain/address.entity';
import { EthnicRacial } from '../domain/ethnic-racial.entity';

describe('GetPersonalInformationService', () => {
  let service: GetPersonalInformationService;
  let repository: jest.Mocked<IPersonalInformationRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPersonalInformationService,
        {
          provide: IPersonalInformationRepository,
          useValue: {
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<GetPersonalInformationService>(
      GetPersonalInformationService,
    );
    repository = module.get(IPersonalInformationRepository);
  });

  it('should return personal information with relations when found', async () => {
    // Arrange
    const id = 'info-1';
    const expectedInfo = new PersonalInformation({
      id: id,
      cpf: '123.456.789-00',
      address: new Address({
        id: 'addr-1',
        zipCode: '12345678',
        street: 'Rua Teste',
        number: '10',
        neighborhood: 'Bairro',
        city: 'Cidade',
        state: 'UF',
      }),
      ethnicity: new EthnicRacial({ id: 1, name: 'Parda' }),
    });

    repository.findById.mockResolvedValue(expectedInfo);

    // Act
    const result = await service.execute(id);

    // Assert
    expect(result).toEqual(expectedInfo);
    expect(repository.findById).toHaveBeenCalledWith(id);
  });

  it('should throw NotFoundException when profile is not found', async () => {
    // Arrange
    const id = 'info-unknown';
    repository.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(service.execute(id)).rejects.toThrow(NotFoundException);
  });
});
