import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { GetAddressService } from './get-address.service';
import { IAddressRepository } from '../ports/address-repository.port';
import { Address } from '../domain/address.entity';

describe('GetAddressService', () => {
  let service: GetAddressService;
  let repository: jest.Mocked<IAddressRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetAddressService,
        {
          provide: IAddressRepository,
          useValue: {
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<GetAddressService>(GetAddressService);
    repository = module.get(IAddressRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return an address when found', async () => {
    // Arrange
    const addressId = 'uuid-123';
    const expectedAddress = new Address({
      id: addressId,
      zipCode: '12345-678',
      street: 'Rua Exemplo',
      number: '123',
      neighborhood: 'Bairro',
      city: 'Cidade',
      state: 'UF',
    });
    repository.findById.mockResolvedValue(expectedAddress);

    // Act
    const result = await service.execute(addressId);

    // Assert
    expect(result).toEqual(expectedAddress);

    expect(repository.findById).toHaveBeenCalledWith(addressId);
  });

  it('should throw NotFoundException when address is not found', async () => {
    // Arrange
    const addressId = 'uuid-not-found';
    repository.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(service.execute(addressId)).rejects.toThrow(NotFoundException);

    expect(repository.findById).toHaveBeenCalledWith(addressId);
  });
});
