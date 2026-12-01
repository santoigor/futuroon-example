import { Injectable } from '@nestjs/common';
import { IGenderIdentityRepository } from '../ports/gender-identity-repository.port';
import { GenderIdentity } from '../domain/gender-identity.entity';

@Injectable()
export class ListGenderIdentitiesService {
  constructor(private readonly repository: IGenderIdentityRepository) {}

  async execute(): Promise<GenderIdentity[]> {
    return this.repository.findAll();
  }
}
