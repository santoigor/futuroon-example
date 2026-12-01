import { Test, TestingModule } from '@nestjs/testing';
import { CreateAddressService } from './create-address.service';
import { IAddressRepository } from '../ports/address-repository.port';
import { CreateAddressDto } from './dtos/address.dto';
import { Address } from '../domain/address.entity';

describe('CreateAddressService', () => {
  let service: CreateAddressService;
  let repository: jest.Mocked<IAddressRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateAddressService,
        {
          provide: IAddressRepository,
          useValue: {
            create: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CreateAddressService>(CreateAddressService);
    repository = module.get(IAddressRepository);
  });

  it('should create a new address', async () => {
    // Arrange
    const dto: CreateAddressDto = {
      zipCode: '12345-000',
      street: 'Rua das Flores',
      number: '42',
      neighborhood: 'Centro',
      city: 'São Paulo',
      state: 'SP',
      complement: 'Apto 101',
    };

    // Simulamos que o repositório retorna o endereço criado com um ID gerado
    const expectedAddress = new Address({ ...dto, id: 'uuid-gerado' });
    repository.create.mockResolvedValue(expectedAddress);

    // Act
    const result = await service.execute(dto);

    // Assert
    expect(result).toEqual(expectedAddress);

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        zipCode: dto.zipCode,
        street: dto.street,
      }),
    );
  });
});
