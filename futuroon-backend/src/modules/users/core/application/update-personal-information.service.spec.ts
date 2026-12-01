import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UpdatePersonalInformationService } from './update-personal-information.service';
import { IPersonalInformationRepository } from '../ports/personal-information-repository.port';
import { UpdatePersonalInformationDto } from './dtos/update-personal-information.dto';
import { PersonalInformation } from '../domain/personal-information.entity';

describe('UpdatePersonalInformationService', () => {
  let service: UpdatePersonalInformationService;
  let repository: jest.Mocked<IPersonalInformationRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdatePersonalInformationService,
        {
          provide: IPersonalInformationRepository,
          useValue: {
            findById: jest.fn(),
            update: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UpdatePersonalInformationService>(
      UpdatePersonalInformationService,
    );
    repository = module.get(IPersonalInformationRepository);
  });

  it('should update only provided fields', async () => {
    // Arrange
    const id = 'info-1'; // PersonalInformation ID, not User ID
    const existingInfo = new PersonalInformation({
      id,
      cpf: '111.111.111-11',
      addressId: 'addr-1',
    });

    const dto: UpdatePersonalInformationDto = {
      phone: 'Novo Telefone',
    };

    repository.findById.mockResolvedValue(existingInfo);
    repository.update.mockResolvedValue(
      new PersonalInformation({
        ...existingInfo,
      }),
    );

    // Act
    const result = await service.execute(id, dto);

    // Assert
    expect(repository.findById).toHaveBeenCalledWith(id);
    expect(repository.update).toHaveBeenCalled();
    expect(result.cpf).toBe(existingInfo.cpf);
  });

  it('should throw NotFoundException if profile does not exist', async () => {
    // Arrange
    const id = 'info-unknown';
    repository.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(service.execute(id, {})).rejects.toThrow(NotFoundException);
  });
});
