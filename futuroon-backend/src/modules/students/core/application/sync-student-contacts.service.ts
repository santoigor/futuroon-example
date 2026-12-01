import { Injectable } from '@nestjs/common';
import { RegisterContactService } from './register-contact.service';
import { UpdateContactService } from './update-contact.service';
import { DeleteContactService } from './delete-contact.service';
import { ListStudentContactsService } from './list-student-contacts.service';
import { StudentEnrollmentContactCommand } from './commands/student-enrollment.command';

@Injectable()
export class SyncStudentContactsService {
  constructor(
    private readonly listContacts: ListStudentContactsService,
    private readonly registerContact: RegisterContactService,
    private readonly updateContact: UpdateContactService,
    private readonly deleteContact: DeleteContactService,
  ) {}

  async execute(
    studentId: string,
    dtos: StudentEnrollmentContactCommand[],
  ): Promise<bigint[]> {
    const currentContacts = await this.listContacts.execute(studentId);
    const currentIds = currentContacts.map((c) => c.id!);

    const incomingIds = dtos
      .filter((c) => c.id)
      .map((c) => BigInt(c.id as string));

    // Delete missing
    const toDelete = currentIds.filter((cid) => !incomingIds.includes(cid));
    for (const delId of toDelete) {
      await this.deleteContact.execute(delId);
    }

    const finalIds: bigint[] = [];

    for (const dto of dtos) {
      if (dto.id) {
        const contactData = {
          name: dto.name,
          relationship: dto.relationship,
          phone: dto.phone,
          type: dto.type,
        };
        const updated = await this.updateContact.execute(
          BigInt(dto.id),
          contactData,
        );
        finalIds.push(updated.id!);
      } else {
        const contactData = {
          name: dto.name,
          relationship: dto.relationship,
          phone: dto.phone,
          type: dto.type,
        };
        const created = await this.registerContact.execute(contactData);
        finalIds.push(created.id!);
      }
    }

    return finalIds;
  }
}
