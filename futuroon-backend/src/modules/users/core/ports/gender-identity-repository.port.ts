import { GenderIdentity } from '../domain/gender-identity.entity';

export abstract class IGenderIdentityRepository {
  abstract findAll(): Promise<GenderIdentity[]>;
  abstract findById(id: number): Promise<GenderIdentity | null>;
}
