import { Injectable, NotFoundException } from '@nestjs/common';
import { IAddressRepository } from '../ports/address-repository.port';
import { Address } from '../domain/address.entity';
import { UpdateAddressDto } from './dtos/address.dto';

@Injectable()
export class UpdateAddressService {
  constructor(private readonly repository: IAddressRepository) {}

  async execute(dto: UpdateAddressDto): Promise<Address> {
    const existingAddress = await this.repository.findById(dto.id);

    if (!existingAddress) {
      throw new NotFoundException('Address not found');
    }

    // 👇 Correção: Verifica se o campo veio antes de atualizar
    if (dto.zipCode !== undefined) existingAddress.zipCode = dto.zipCode;
    if (dto.street !== undefined) existingAddress.street = dto.street;
    if (dto.number !== undefined) existingAddress.number = dto.number;
    if (dto.complement !== undefined)
      existingAddress.complement = dto.complement;
    if (dto.neighborhood !== undefined)
      existingAddress.neighborhood = dto.neighborhood;
    if (dto.city !== undefined) existingAddress.city = dto.city;
    if (dto.state !== undefined) existingAddress.state = dto.state;

    return this.repository.update(existingAddress);
  }
}
