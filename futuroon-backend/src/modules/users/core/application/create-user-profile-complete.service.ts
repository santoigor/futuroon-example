import { Injectable } from '@nestjs/common';
import { PersonalInformation } from '../domain/personal-information.entity';
import { CreateAddressService } from './create-address.service';
import { CreatePersonalInformationService } from './create-personal-information.service';
import { UpdateUserService } from './update-user.service';
import { CreateUserProfileCompleteCommand } from './commands/user-profile-complete.command';

@Injectable()
export class CreateUserProfileCompleteService {
  constructor(
    private readonly createAddressService: CreateAddressService,
    private readonly createProfileService: CreatePersonalInformationService,
    private readonly updateUserService: UpdateUserService,
  ) {}

  async execute(
    userId: string,
    dto: CreateUserProfileCompleteCommand,
  ): Promise<PersonalInformation> {
    const { educationalLevelId, ...personalInfoDto } = dto;

    const createdAddress = await this.createAddressService.execute(
      personalInfoDto.address,
    );

    const userUpdatePayload: {
      phone?: string;
      socialName?: string;
      educationalLevelId?: number;
      personalInformationId?: string;
    } = {};

    if (personalInfoDto.phone !== undefined) {
      userUpdatePayload.phone = personalInfoDto.phone;
    }

    if (personalInfoDto.socialName !== undefined) {
      userUpdatePayload.socialName = personalInfoDto.socialName;
    }

    if (educationalLevelId !== undefined) {
      userUpdatePayload.educationalLevelId = educationalLevelId;
    }

    if (Object.keys(userUpdatePayload).length > 0) {
      await this.updateUserService.execute(userId, userUpdatePayload);
    }

    const profile = await this.createProfileService.execute({
      ...personalInfoDto,
      addressId: createdAddress.id!,
    });

    profile.address = createdAddress;

    await this.updateUserService.execute(userId, {
      personalInformationId: profile.id,
    });

    return profile;
  }
}
