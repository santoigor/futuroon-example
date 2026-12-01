import { Injectable, NotFoundException } from '@nestjs/common';
import { IAddressRepository } from '../ports/address-repository.port';
import { Address } from '../domain/address.entity';

@Injectable()
export class GetAddressService {
  constructor(private readonly repository: IAddressRepository) {}

  async execute(id: string): Promise<Address> {
    const address = await this.repository.findById(id);

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }
}
