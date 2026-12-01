import { Module } from '@nestjs/common';
import { DatabaseModule } from '@/shared/infra/database/database.module';

// Controllers
import { UsersController } from '../api/users.controller';
import { UserLookupsController } from '../api/user-lookups.controller';
import { UserAddressController } from '../api/user-address.controller';
import { UserPersonalInformationController } from '../api/user-personal-information.controller'; // (Ou UserProfileController, verifique o nome exato)
import { UsersVolunteersController } from '../api/users-volunteers.controller';

// Services
import { InviteUserService } from '../core/application/invite-user.service';
import { FindUserByEmailService } from '../core/application/find-user-by-email.service';
import { ListUsersService } from '../core/application/list-users.service';
import { ListPendingUsersService } from '../core/application/list-pending-users.service';
import { ListInstructorsService } from '../core/application/list-instructors.service';
import { ListInstructorsDirectoryService } from '../core/application/list-instructors-directory.service';
import { GetInstructorDetailsService } from '../core/application/get-instructor-details.service';
import { ListEthnicRacialService } from '../core/application/list-ethnic-racial.service';
import { ListGenderIdentitiesService } from '../core/application/list-gender-identities.service';
import { ListSexualOrientationsService } from '../core/application/list-sexual-orientations.service';
import { ListEducationalLevelsService } from '../core/application/list-educational-levels.service';
import { CreateAddressService } from '../core/application/create-address.service';
import { GetAddressService } from '../core/application/get-address.service';
import { UpdateAddressService } from '../core/application/update-address.service';
import { CreatePersonalInformationService } from '../core/application/create-personal-information.service';
import { RegisterPersonalInformationService } from '../core/application/register-personal-information.service';
import { GetPersonalInformationService } from '../core/application/get-personal-information.service';
import { UpdatePersonalInformationService } from '../core/application/update-personal-information.service';
import { UpdateUserService } from '../core/application/update-user.service';
import { GetUserByIdService } from '../core/application/get-user-by-id.service';
import { GetUserWithPersonalInformationService } from '../core/application/get-user-with-personal-information.service';
import { CreateUserProfileCompleteService } from '../core/application/create-user-profile-complete.service';
import { UpdateUserProfileCompleteService } from '../core/application/update-user-profile-complete.service';
import { GetUserManagementByIdService } from '../core/application/get-user-management-by-id.service';
import { RedefineVolunteerPasswordService } from '../core/application/redefine-volunteer-password.service';
import { CreatePublicVolunteerService } from '../core/application/create-public-volunteer.service';
import { ListVolunteersService } from '../core/application/list-volunteers.service';
import { UpdateVolunteerStatusService } from '../core/application/update-volunteer-status.service';
import { UpdateUserAdminService } from '../core/application/update-user-admin.service';
import { UpdateUserRolesService } from '../core/application/update-user-roles.service';
import { ToggleUserStatusService } from '../core/application/toggle-user-status.service';
import { DeleteUserService } from '../core/application/delete-user.service';

// 👇 IMPORTS DAS PORTAS (INTERFACES/ABSTRACT CLASSES) - ESSENCIAIS!
import { IEthnicRacialRepository } from '../core/ports/ethnic-racial-repository.port';
import { IGenderIdentityRepository } from '../core/ports/gender-identity-repository.port';
import { ISexualOrientationRepository } from '../core/ports/sexual-orientation-repository.port';
import { IEducationalLevelRepository } from '../core/ports/educational-level-repository.port';
import { IAddressRepository } from '../core/ports/address-repository.port';
import { IPersonalInformationRepository } from '../core/ports/personal-information-repository.port';

// Adapters
import { PrismaUserRepository } from './database/prisma-user-repository.adapter';
import { PrismaEthnicRacialRepository } from './database/prisma-ethnic-racial-repository.adapter';
import { PrismaGenderIdentityRepository } from './database/prisma-gender-identity-repository.adapter';
import { PrismaSexualOrientationRepository } from './database/prisma-sexual-orientation-repository.adapter';
import { PrismaEducationalLevelRepository } from './database/prisma-educational-level-repository.adapter';
import { PrismaAddressRepository } from './database/prisma-address-repository.adapter';
import { PrismaPersonalInformationRepository } from './database/prisma-personal-information-repository.adapter';
import { IUserRepository } from '../core/ports/user-repository.port';
import { IVolunteerRepository } from '../core/ports/volunteer-repository.port';
import { PrismaVolunteerRepository } from './database/prisma-volunteer-repository.adapter';

@Module({
  imports: [DatabaseModule],
  controllers: [
    UsersVolunteersController,
    UsersController,
    UserLookupsController,
    UserAddressController,
    UserPersonalInformationController,
  ],
  providers: [
    // Core Users
    InviteUserService,
    FindUserByEmailService,
    ListUsersService,
    ListPendingUsersService,
    ListInstructorsService,
    ListInstructorsDirectoryService,
    GetInstructorDetailsService,
    RedefineVolunteerPasswordService,
    CreatePublicVolunteerService,
    ListVolunteersService,
    UpdateVolunteerStatusService,
    UpdateUserService,
    UpdateUserAdminService,
    UpdateUserRolesService,
    ToggleUserStatusService,
    DeleteUserService,
    GetUserByIdService,
    GetUserManagementByIdService,
    {
      provide: IUserRepository,
      useClass: PrismaUserRepository,
    },

    // Lookups
    ListEthnicRacialService,
    {
      provide: IEthnicRacialRepository, // 👈 SEM ASPAS
      useClass: PrismaEthnicRacialRepository,
    },

    ListGenderIdentitiesService,
    {
      provide: IGenderIdentityRepository, // 👈 SEM ASPAS
      useClass: PrismaGenderIdentityRepository,
    },

    ListSexualOrientationsService,
    {
      provide: ISexualOrientationRepository, // 👈 SEM ASPAS
      useClass: PrismaSexualOrientationRepository,
    },

    ListEducationalLevelsService,
    {
      provide: IEducationalLevelRepository,
      useClass: PrismaEducationalLevelRepository,
    },

    // Address
    CreateAddressService,
    GetAddressService,
    UpdateAddressService,
    {
      provide: IAddressRepository, // 👈 SEM ASPAS
      useClass: PrismaAddressRepository,
    },

    // Personal Info
    CreatePersonalInformationService,
    RegisterPersonalInformationService,
    GetPersonalInformationService,
    UpdatePersonalInformationService,
    GetUserWithPersonalInformationService,
    CreateUserProfileCompleteService,
    UpdateUserProfileCompleteService,
    {
      provide: IPersonalInformationRepository, // 👈 SEM ASPAS
      useClass: PrismaPersonalInformationRepository,
    },
    {
      provide: IVolunteerRepository,
      useClass: PrismaVolunteerRepository,
    },
  ],
  exports: [
    FindUserByEmailService,
    IUserRepository,
    CreateAddressService,
    UpdateAddressService,
    RegisterPersonalInformationService,
    UpdatePersonalInformationService,
    GetUserWithPersonalInformationService,
    GetUserByIdService,
  ],
})
export class UsersModule {}
