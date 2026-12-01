import { EthnicRacial } from '../domain/ethnic-racial.entity';

export abstract class IEthnicRacialRepository {
  abstract findAll(): Promise<EthnicRacial[]>;
  abstract findById(id: number): Promise<EthnicRacial | null>;
}
