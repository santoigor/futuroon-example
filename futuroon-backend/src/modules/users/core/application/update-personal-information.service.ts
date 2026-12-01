import { Injectable, NotFoundException } from '@nestjs/common';
import { IPersonalInformationRepository } from '../ports/personal-information-repository.port';
import { UpdatePersonalInformationDto } from './dtos/update-personal-information.dto';
import { PersonalInformation } from '../domain/personal-information.entity';

@Injectable()
export class UpdatePersonalInformationService {
  constructor(private readonly repository: IPersonalInformationRepository) {}

  async execute(
    id: string,
    dto: UpdatePersonalInformationDto,
  ): Promise<PersonalInformation> {
    const personalInfo = await this.repository.findById(id);

    if (!personalInfo) {
      throw new NotFoundException('Personal information not found');
    }

    return this.applyUpdate(personalInfo, dto);
  }

  private async applyUpdate(
    personalInfo: PersonalInformation,
    dto: UpdatePersonalInformationDto,
  ): Promise<PersonalInformation> {
    if (dto.cpf !== undefined) personalInfo.cpf = dto.cpf;
    if (dto.birthDate !== undefined) {
      personalInfo.birthDate = dto.birthDate ? new Date(dto.birthDate) : null;
    }
    if (dto.disability !== undefined) personalInfo.disability = dto.disability;

    if (dto.ethnicityId !== undefined)
      personalInfo.ethnicityId = dto.ethnicityId;
    if (dto.genderIdentityId !== undefined)
      personalInfo.genderIdentityId = dto.genderIdentityId;
    if (dto.sexualOrientationId !== undefined)
      personalInfo.sexualOrientationId = dto.sexualOrientationId;
    if (dto.addressId !== undefined) personalInfo.addressId = dto.addressId;

    return this.repository.update(personalInfo);
  }
}
