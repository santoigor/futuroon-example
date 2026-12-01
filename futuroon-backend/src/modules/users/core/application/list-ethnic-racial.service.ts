import { Injectable } from '@nestjs/common';
import { IEthnicRacialRepository } from '../ports/ethnic-racial-repository.port';
import { EthnicRacial } from '../domain/ethnic-racial.entity';

@Injectable()
export class ListEthnicRacialService {
  constructor(private readonly repository: IEthnicRacialRepository) {}

  async execute(): Promise<EthnicRacial[]> {
    return this.repository.findAll();
  }
}
