import { Injectable } from '@nestjs/common';
import { Address } from '@prisma/client'; // Tipo do Prisma
import { IAddressRepository } from '../../core/ports/address-repository.port';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import { Address as AddressEntity } from '../../core/domain/address.entity';

@Injectable()
export class PrismaAddressRepository implements IAddressRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Recupera o client da transação se existir, senão usa o padrão
  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  private toDomain(raw: Address): AddressEntity {
    return new AddressEntity({
      id: raw.id,
      zipCode: raw.zipCode,
      street: raw.street,
      number: raw.number,
      complement: raw.complement,
      neighborhood: raw.neighborhood,
      city: raw.city,
      state: raw.state,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  async create(address: AddressEntity): Promise<AddressEntity> {
    const newAddress = await this.client.address.create({
      data: {
        zipCode: address.zipCode,
        street: address.street,
        number: address.number,
        complement: address.complement,
        neighborhood: address.neighborhood,
        city: address.city,
        state: address.state,
      },
    });

    return this.toDomain(newAddress);
  }

  async findById(id: string): Promise<AddressEntity | null> {
    const found = await this.client.address.findUnique({
      where: { id },
    });

    if (!found) return null;

    return this.toDomain(found);
  }

  async update(address: AddressEntity): Promise<AddressEntity> {
    if (!address.id) throw new Error('Address ID is required for update');

    const updated = await this.client.address.update({
      where: { id: address.id },
      data: {
        zipCode: address.zipCode,
        street: address.street,
        number: address.number,
        complement: address.complement,
        neighborhood: address.neighborhood,
        city: address.city,
        state: address.state,
      },
    });

    return this.toDomain(updated);
  }
}
