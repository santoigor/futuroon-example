import { Address } from '../domain/address.entity';

export abstract class IAddressRepository {
  abstract create(address: Address): Promise<Address>;
  abstract findById(id: string): Promise<Address | null>;
  abstract update(address: Address): Promise<Address>;
}
