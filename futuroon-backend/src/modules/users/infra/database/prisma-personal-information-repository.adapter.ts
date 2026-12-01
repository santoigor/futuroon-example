import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { IPersonalInformationRepository } from '../../core/ports/personal-information-repository.port';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';

import { PersonalInformation as PersonalInfoEntity } from '../../core/domain/personal-information.entity';
import { Address as AddressEntity } from '../../core/domain/address.entity';
import { EthnicRacial as EthnicRacialEntity } from '../../core/domain/ethnic-racial.entity';
import { GenderIdentity as GenderIdentityEntity } from '../../core/domain/gender-identity.entity';
import { SexualOrientation as SexualOrientationEntity } from '../../core/domain/sexual-orientation.entity';

type PersonalInfoWithRelations = Prisma.PersonalInformationGetPayload<{
  include: {
    address: true;
    ethnicity: true;
    genderIdentity: true;
    sexualOrientation: true;
  };
}>;

@Injectable()
export class PrismaPersonalInformationRepository implements IPersonalInformationRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Recupera o client da transação se existir, senão usa o padrão
  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  // 👇 O Mapeador Inteligente
  private toDomain(raw: PersonalInfoWithRelations): PersonalInfoEntity {
    return new PersonalInfoEntity({
      id: raw.id,
      cpf: raw.cpf,
      birthDate: raw.birthDate,
      disability: raw.disability,

      // IDs
      ethnicityId: raw.ethnicityId,
      genderIdentityId: raw.genderIdentityId,
      sexualOrientationId: raw.sexualOrientationId,
      addressId: raw.addressId,

      // 👇 Lazy Loading: Instancia apenas se o Prisma retornou o objeto
      address: raw.address
        ? new AddressEntity({
            id: raw.address.id,
            zipCode: raw.address.zipCode,
            street: raw.address.street,
            number: raw.address.number,
            complement: raw.address.complement,
            neighborhood: raw.address.neighborhood,
            city: raw.address.city,
            state: raw.address.state,
          })
        : null,

      ethnicity: raw.ethnicity
        ? new EthnicRacialEntity({
            id: raw.ethnicity.id,
            name: raw.ethnicity.name,
            ethnicity: raw.ethnicity.ethnicity,
          })
        : null,

      genderIdentity: raw.genderIdentity
        ? new GenderIdentityEntity({
            id: raw.genderIdentity.id,
            name: raw.genderIdentity.name,
          })
        : null,

      sexualOrientation: raw.sexualOrientation
        ? new SexualOrientationEntity({
            id: raw.sexualOrientation.id,
            name: raw.sexualOrientation.name,
          })
        : null,

      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  async create(data: PersonalInfoEntity): Promise<PersonalInfoEntity> {
    const created = await this.client.personalInformation.create({
      data: {
        cpf: data.cpf,

        birthDate: data.birthDate,
        disability: data.disability,
        ethnicityId: data.ethnicityId,
        genderIdentityId: data.genderIdentityId,
        sexualOrientationId: data.sexualOrientationId,
        addressId: data.addressId,
      },
      // Retornamos com includes para já devolver o objeto completo se necessário
      include: {
        address: true,
        ethnicity: true,
        genderIdentity: true,
        sexualOrientation: true,
      },
    });

    return this.toDomain(created);
  }

  async update(data: PersonalInfoEntity): Promise<PersonalInfoEntity> {
    if (!data.id) throw new Error('ID is required for update');

    const updated = await this.client.personalInformation.update({
      where: { id: data.id },
      data: {
        cpf: data.cpf,
        birthDate: data.birthDate,
        disability: data.disability,
        ethnicityId: data.ethnicityId,
        genderIdentityId: data.genderIdentityId,
        sexualOrientationId: data.sexualOrientationId,
        addressId: data.addressId,
      },
      include: {
        address: true,
        ethnicity: true,
        genderIdentity: true,
        sexualOrientation: true,
      },
    });

    return this.toDomain(updated);
  }

  async findById(id: string): Promise<PersonalInfoEntity | null> {
    const found = await this.client.personalInformation.findUnique({
      where: { id },
      include: {
        address: true,
        ethnicity: true,
        genderIdentity: true,
        sexualOrientation: true,
      },
    });

    if (!found) return null;
    return this.toDomain(found);
  }
}
