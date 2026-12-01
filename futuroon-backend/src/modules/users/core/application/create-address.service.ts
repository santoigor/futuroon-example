import { Injectable } from '@nestjs/common';
import { IAddressRepository } from '../ports/address-repository.port';
import { Address } from '../domain/address.entity';
import { CreateAddressDto } from './dtos/address.dto';

@Injectable()
export class CreateAddressService {
  constructor(private readonly repository: IAddressRepository) {}

  async execute(dto: CreateAddressDto): Promise<Address> {
    const address = new Address({
      zipCode: dto.zipCode,
      street: dto.street,
      number: dto.number,
      complement: dto.complement,
      neighborhood: dto.neighborhood,
      city: dto.city,
      state: dto.state,
    });

    return this.repository.create(address);
  }
}
