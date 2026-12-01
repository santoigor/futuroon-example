import { Injectable } from '@nestjs/common';
import { PersonalInformation } from '../domain/personal-information.entity';
import { UpdateAddressService } from './update-address.service';
import { UpdatePersonalInformationService } from './update-personal-information.service';
import { GetUserWithPersonalInformationService } from './get-user-with-personal-information.service';
import { GetPersonalInformationService } from './get-personal-information.service';
import { UpdateUserService } from './update-user.service';
import { UpdateUserProfileCompleteCommand } from './commands/user-profile-complete.command';

@Injectable()
export class UpdateUserProfileCompleteService {
  constructor(
    private readonly getUserWithPersonalInformationService: GetUserWithPersonalInformationService,
    private readonly getProfileService: GetPersonalInformationService,
    private readonly updateAddressService: UpdateAddressService,
    private readonly updateUserService: UpdateUserService,
    private readonly updateProfileService: UpdatePersonalInformationService,
  ) {}

  async execute(
    userId: string,
    dto: UpdateUserProfileCompleteCommand,
  ): Promise<PersonalInformation> {
    const userWithInfo =
      await this.getUserWithPersonalInformationService.execute(userId);
    const personalInformationId = userWithInfo.personalInformationId!;

    const currentProfile = await this.getProfileService.execute(
      personalInformationId,
    );
    const addressIdToUpdate = currentProfile.addressId;

    if (dto.address) {
      await this.updateAddressService.execute({
        ...dto.address,
        id: addressIdToUpdate!,
      });
    }

    const userUpdatePayload: {
      educationalLevelId?: number;
      socialName?: string;
    } = {};

    if (dto.educationalLevelId !== undefined) {
      userUpdatePayload.educationalLevelId = dto.educationalLevelId;
    }

    if (dto.socialName !== undefined) {
      userUpdatePayload.socialName = dto.socialName;
    }

    if (Object.keys(userUpdatePayload).length > 0) {
      await this.updateUserService.execute(userId, userUpdatePayload);
    }

    const { educationalLevelId, ...updateProfileDto } = dto;
    void educationalLevelId;

    await this.updateProfileService.execute(personalInformationId, {
      ...updateProfileDto,
      addressId: addressIdToUpdate,
    });

    return this.getProfileService.execute(personalInformationId);
  }
}
