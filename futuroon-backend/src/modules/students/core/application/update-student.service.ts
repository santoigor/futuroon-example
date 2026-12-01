import { Injectable, NotFoundException } from '@nestjs/common';
import { IStudentRepository } from '../ports/student-repository.port';
import { Student } from '../domain/student.entity';
import { StudentStatus } from '../domain/student-status.enum';
import { Contact } from '../domain/contact.entity';

export interface UpdateStudentCommand {
  name?: string;
  socialName?: string;
  email?: string;
  phone?: string;
  allergies?: string;
  status?: string;
  educationalLevelId?: number;
  personalInformationId?: string;
  submittedDocumentsId?: bigint;
  contactIds?: bigint[];
}

@Injectable()
export class UpdateStudentService {
  constructor(private readonly repository: IStudentRepository) {}

  async execute(id: string, command: UpdateStudentCommand): Promise<Student> {
    const student = await this.repository.findById(id);

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    if (command.name !== undefined) student.name = command.name;
    if (command.socialName !== undefined)
      student.socialName = command.socialName;
    if (command.email !== undefined) student.email = command.email;
    if (command.phone !== undefined) student.phone = command.phone;
    if (command.allergies !== undefined) student.allergies = command.allergies;
    if (command.status !== undefined)
      student.status = command.status as StudentStatus;
    if (command.educationalLevelId !== undefined)
      student.educationalLevelId = command.educationalLevelId;
    if (command.personalInformationId !== undefined)
      student.personalInformationId = command.personalInformationId;
    if (command.submittedDocumentsId !== undefined)
      student.submittedDocumentsId = command.submittedDocumentsId;

    if (command.contactIds) {
      student.contacts = command.contactIds.map(
        (cid) => new Contact({ id: cid }),
      );
    }

    return this.repository.update(student);
  }
}
