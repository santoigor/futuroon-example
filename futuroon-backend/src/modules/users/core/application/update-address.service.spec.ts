import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UpdateAddressService } from './update-address.service';
import { IAddressRepository } from '../ports/address-repository.port';
import { UpdateAddressDto } from './dtos/address.dto';
import { Address } from '../domain/address.entity';

describe('UpdateAddressService', () => {
  let service: UpdateAddressService;
  let repository: jest.Mocked<IAddressRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateAddressService,
        {
          provide: IAddressRepository,
          useValue: {
            findById: jest.fn(),
            update: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UpdateAddressService>(UpdateAddressService);
    repository = module.get(IAddressRepository);
  });

  it('should update an existing address', async () => {
    // Arrange
    const dto: UpdateAddressDto = {
      id: 'addr-123',
      zipCode: '99999-999',
      street: 'Rua Nova',
      number: '100',
      neighborhood: 'Novo Bairro',
      city: 'Nova Cidade',
      state: 'NC',
      complement: 'Casa',
    };

    const existingAddress = new Address({
      id: 'addr-123',
      zipCode: '00000-000',
      street: 'Rua Velha',
      number: '1',
      neighborhood: 'Bairro Velho',
      city: 'Cidade Velha',
      state: 'CV',
    });

    // Simulamos que o findById encontrou o endereço antigo
    repository.findById.mockResolvedValue(existingAddress);

    // Simulamos que o update retorna o objeto já modificado
    // Nota: Na prática, o objeto "existingAddress" é alterado por referência dentro do service,
    // mas aqui garantimos que o mock retorne algo consistente.
    repository.update.mockResolvedValue(existingAddress);

    // Act
    const result = await service.execute(dto);

    // Assert

    expect(repository.findById).toHaveBeenCalledWith(dto.id);

    expect(repository.update).toHaveBeenCalledTimes(1);

    // Verifica se os campos foram atualizados na entidade
    expect(result.street).toBe(dto.street);
    expect(result.zipCode).toBe(dto.zipCode);
  });

  it('should throw NotFoundException if address does not exist', async () => {
    // Arrange
    const dto: UpdateAddressDto = {
      id: 'addr-not-found',
      zipCode: '123',
      street: 'Rua',
      number: '1',
      neighborhood: 'Bairro',
      city: 'Cidade',
      state: 'UF',
    };

    repository.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(service.execute(dto)).rejects.toThrow(NotFoundException);

    expect(repository.update).not.toHaveBeenCalled();
  });
});
