import { Test, TestingModule } from '@nestjs/testing';
import { RegisterPersonalInformationService } from './register-personal-information.service';
import { IPersonalInformationRepository } from '../ports/personal-information-repository.port';
import { RegisterPersonalInformationDto } from './dtos/register-personal-information.dto';
import { PersonalInformation } from '../domain/personal-information.entity';

describe('RegisterPersonalInformationService', () => {
  let service: RegisterPersonalInformationService;
  let repository: IPersonalInformationRepository;

  const mockRepository = {
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegisterPersonalInformationService,
        {
          provide: IPersonalInformationRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<RegisterPersonalInformationService>(
      RegisterPersonalInformationService,
    );
    repository = module.get<IPersonalInformationRepository>(
      IPersonalInformationRepository,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create personal information', async () => {
    const dto: RegisterPersonalInformationDto = {
      cpf: '12345678900',
      birthDate: '1990-01-01',
      disability: 'None',
      addressId: BigInt(1),
    };

    // Mocking the repository to return the entity passed to it
    mockRepository.create.mockImplementation(async (entity) => {
      const created = new PersonalInformation({
        cpf: entity.cpf,
        birthDate: entity.birthDate,
        disability: entity.disability,
        ethnicityId: entity.ethnicityId,
        genderIdentityId: entity.genderIdentityId,
        sexualOrientationId: entity.sexualOrientationId,
        addressId: entity.addressId,
        id: '1',
      });
      return created;
    });

    const result = await service.execute(dto);

    expect(repository.create).toHaveBeenCalled();
    expect(result.cpf).toBe(dto.cpf);
    expect(result.id).toBe('1');
  });
});
