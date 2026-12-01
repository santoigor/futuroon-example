import { Injectable } from '@nestjs/common';
import { IPersonalInformationRepository } from '../ports/personal-information-repository.port';
import { RegisterPersonalInformationDto } from './dtos/register-personal-information.dto';
import { PersonalInformation } from '../domain/personal-information.entity';

@Injectable()
export class RegisterPersonalInformationService {
  constructor(private readonly repository: IPersonalInformationRepository) {}

  async execute(
    dto: RegisterPersonalInformationDto,
  ): Promise<PersonalInformation> {
    const personalInfo = new PersonalInformation({
      cpf: dto.cpf,
      birthDate: dto.birthDate ? new Date(dto.birthDate) : null,
      disability: dto.disability,
      ethnicityId: dto.ethnicityId,
      genderIdentityId: dto.genderIdentityId,
      sexualOrientationId: dto.sexualOrientationId,
      addressId: dto.addressId,
    });

    return this.repository.create(personalInfo);
  }
}
