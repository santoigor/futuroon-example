import { Injectable } from '@nestjs/common';
import { CreateAddressService } from '@/modules/users/core/application/create-address.service';
import { UpdateAddressService } from '@/modules/users/core/application/update-address.service';
import { RegisterPersonalInformationService } from '@/modules/users/core/application/register-personal-information.service';
import { UpdatePersonalInformationService } from '@/modules/users/core/application/update-personal-information.service';
import { GetStudentService } from './get-student.service';
import { RegisterSubmittedDocumentsService } from './register-submitted-documents.service';
import { UpdateSubmittedDocumentsService } from './update-submitted-documents.service';
import { SyncStudentContactsService } from './sync-student-contacts.service';
import {
  StudentEnrollmentContactCommand,
  StudentEnrollmentPersonalInformationCommand,
  StudentEnrollmentSubmittedDocumentsCommand,
} from './commands/student-enrollment.command';

export interface SyncStudentEnrollmentDataInput {
  studentId: string;
  personalInformation?: StudentEnrollmentPersonalInformationCommand;
  submittedDocuments?: StudentEnrollmentSubmittedDocumentsCommand;
  contacts?: StudentEnrollmentContactCommand[];
}

export interface SyncStudentEnrollmentDataResult {
  personalInformationId: string | undefined;
  submittedDocumentsId: bigint | undefined;
  contactIds: bigint[] | undefined;
}

@Injectable()
export class SyncStudentEnrollmentDataService {
  constructor(
    private readonly getStudentService: GetStudentService,
    private readonly createAddressService: CreateAddressService,
    private readonly updateAddressService: UpdateAddressService,
    private readonly registerPersonalInformationService: RegisterPersonalInformationService,
    private readonly updatePersonalInformationService: UpdatePersonalInformationService,
    private readonly registerSubmittedDocumentsService: RegisterSubmittedDocumentsService,
    private readonly updateSubmittedDocumentsService: UpdateSubmittedDocumentsService,
    private readonly syncStudentContactsService: SyncStudentContactsService,
  ) {}

  async execute(
    input: SyncStudentEnrollmentDataInput,
  ): Promise<SyncStudentEnrollmentDataResult> {
    const currentStudent = await this.getStudentService.execute(
      input.studentId,
    );

    let personalInformationId = currentStudent.personalInformationId;
    let submittedDocumentsId = currentStudent.submittedDocumentsId;
    let contactIds: bigint[] | undefined;

    if (input.personalInformation) {
      let addressId = currentStudent.personalInformation?.addressId;

      if (input.personalInformation.address) {
        if (addressId) {
          await this.updateAddressService.execute({
            ...input.personalInformation.address,
            id: addressId,
          });
        } else {
          const newAddress = await this.createAddressService.execute({
            zipCode: input.personalInformation.address.zipCode!,
            street: input.personalInformation.address.street!,
            number: input.personalInformation.address.number!,
            complement: input.personalInformation.address.complement,
            neighborhood: input.personalInformation.address.neighborhood!,
            city: input.personalInformation.address.city!,
            state: input.personalInformation.address.state!,
          });
          addressId = newAddress.id;
        }
      }

      if (personalInformationId) {
        await this.updatePersonalInformationService.execute(
          personalInformationId,
          {
            ...input.personalInformation,
            addressId: addressId ?? undefined,
          },
        );
      } else {
        const newPersonalInformation =
          await this.registerPersonalInformationService.execute({
            cpf: input.personalInformation.cpf!,
            birthDate: input.personalInformation.birthDate,
            disability: input.personalInformation.disability,
            ethnicityId: input.personalInformation.ethnicityId,
            genderIdentityId: input.personalInformation.genderIdentityId,
            sexualOrientationId: input.personalInformation.sexualOrientationId,
            addressId: addressId ?? undefined,
          });
        personalInformationId = newPersonalInformation.id;
      }
    }

    if (input.submittedDocuments) {
      if (submittedDocumentsId) {
        await this.updateSubmittedDocumentsService.execute(
          submittedDocumentsId,
          input.submittedDocuments,
        );
      } else {
        const newSubmittedDocuments =
          await this.registerSubmittedDocumentsService.execute(
            input.submittedDocuments,
          );
        submittedDocumentsId = newSubmittedDocuments.id;
      }
    }

    if (input.contacts !== undefined) {
      contactIds = await this.syncStudentContactsService.execute(
        input.studentId,
        input.contacts,
      );
    }

    return {
      personalInformationId,
      submittedDocumentsId,
      contactIds,
    };
  }
}
