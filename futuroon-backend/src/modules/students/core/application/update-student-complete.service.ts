import { Injectable } from '@nestjs/common';
import { Student } from '../domain/student.entity';
import {
  UpdateStudentCommand,
  UpdateStudentService,
} from './update-student.service';
import { GetStudentService } from './get-student.service';
import { SyncStudentEnrollmentDataService } from './sync-student-enrollment-data.service';
import { UpdateStudentCompleteCommand } from './commands/student-enrollment.command';

@Injectable()
export class UpdateStudentCompleteService {
  constructor(
    private readonly getStudentService: GetStudentService,
    private readonly syncStudentEnrollmentDataService: SyncStudentEnrollmentDataService,
    private readonly updateStudentService: UpdateStudentService,
  ) {}

  async execute(
    id: string,
    dto: UpdateStudentCompleteCommand,
  ): Promise<Student> {
    const currentStudent = await this.getStudentService.execute(id);

    const synced = await this.syncStudentEnrollmentDataService.execute({
      studentId: id,
      personalInformation: dto.personalInformation,
      submittedDocuments: dto.submittedDocuments,
      contacts: dto.contacts,
    });

    const updateCommand: UpdateStudentCommand = {
      name: dto.name,
      socialName: dto.socialName,
      email: dto.email,
      phone: dto.phone,
      allergies: dto.allergies,
      status: dto.status,
      educationalLevelId: dto.educationalLevelId,
      personalInformationId:
        synced.personalInformationId !== currentStudent.personalInformationId
          ? synced.personalInformationId
          : undefined,
      submittedDocumentsId:
        synced.submittedDocumentsId !== currentStudent.submittedDocumentsId
          ? synced.submittedDocumentsId
          : undefined,
      contactIds: dto.contacts !== undefined ? synced.contactIds : undefined,
    };

    return this.updateStudentService.execute(id, updateCommand);
  }
}
