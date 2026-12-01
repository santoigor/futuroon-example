import { Injectable, NotFoundException } from '@nestjs/common';
import { Student } from '../domain/student.entity';
import { UpsertEnrollStudentService } from './upsert-enroll-student.service';
import { SyncStudentEnrollmentDataService } from './sync-student-enrollment-data.service';
import { EnrollStudentService } from './enroll-student.service';
import { GetStudentService } from './get-student.service';
import { EnrollStudentCompleteCommand } from './commands/student-enrollment.command';

@Injectable()
export class EnrollStudentCompleteService {
  constructor(
    private readonly upsertEnrollStudentService: UpsertEnrollStudentService,
    private readonly syncStudentEnrollmentDataService: SyncStudentEnrollmentDataService,
    private readonly enrollStudentService: EnrollStudentService,
    private readonly getStudentService: GetStudentService,
  ) {}

  async execute(dto: EnrollStudentCompleteCommand): Promise<Student> {
    const baseStudent = await this.upsertEnrollStudentService.execute({
      name: dto.name,
      socialName: dto.socialName,
      email: dto.email,
      phone: dto.phone,
      courseName: dto.courseName,
      educationalLevelId: dto.educationalLevelId,
      allergies: dto.allergies,
      cpf: dto.cpf,
    });

    const synced = await this.syncStudentEnrollmentDataService.execute({
      studentId: baseStudent.id!,
      personalInformation: dto.personalInformation,
      submittedDocuments: dto.submittedDocuments,
      contacts: dto.contacts,
    });

    if (!synced.personalInformationId) {
      throw new NotFoundException('Personal information not found for student');
    }

    if (!synced.submittedDocumentsId) {
      throw new NotFoundException('Submitted documents not found for student');
    }

    const enrolled = await this.enrollStudentService.execute(
      baseStudent.id!,
      synced.personalInformationId,
      synced.submittedDocumentsId,
      synced.contactIds,
      dto.educationalLevelId,
      dto.allergies,
    );

    const fullStudent = await this.getStudentService.execute(enrolled.id!);
    return fullStudent;
  }
}
