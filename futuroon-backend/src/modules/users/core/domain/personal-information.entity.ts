import { Address } from './address.entity';
import { EthnicRacial } from './ethnic-racial.entity';
import { GenderIdentity } from './gender-identity.entity';
import { SexualOrientation } from './sexual-orientation.entity';

export interface PersonalInformationProps {
  id?: string;
  cpf: string;
  birthDate?: Date | null;
  disability?: string | null;

  // Foreign Keys
  ethnicityId?: number | null;
  genderIdentityId?: number | null;
  sexualOrientationId?: number | null;
  addressId?: string | null;

  // 👇 Relacionamentos (Lazy Loading)
  address?: Address | null;
  ethnicity?: EthnicRacial | null;
  genderIdentity?: GenderIdentity | null;
  sexualOrientation?: SexualOrientation | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export class PersonalInformation {
  id?: string;
  cpf: string;
  birthDate?: Date | null;
  disability?: string | null;

  ethnicityId?: number | null;
  genderIdentityId?: number | null;
  sexualOrientationId?: number | null;
  addressId?: string | null;

  // Propriedades Lazy
  address?: Address | null;
  ethnicity?: EthnicRacial | null;
  genderIdentity?: GenderIdentity | null;
  sexualOrientation?: SexualOrientation | null;

  createdAt?: Date;
  updatedAt?: Date;

  constructor(props: PersonalInformationProps) {
    Object.assign(this, props);
  }
}
