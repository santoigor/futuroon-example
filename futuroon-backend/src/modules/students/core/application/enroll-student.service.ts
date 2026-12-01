import { Injectable, NotFoundException } from '@nestjs/common';
import { IStudentRepository } from '../ports/student-repository.port';
import { StudentStatus } from '../domain/student-status.enum';
import { Student } from '../domain/student.entity';
import { Contact } from '../domain/contact.entity';

@Injectable()
export class EnrollStudentService {
  constructor(private readonly studentRepository: IStudentRepository) {}

  async execute(
    studentId: string,
    personalInformationId: string,
    submittedDocumentsId: bigint,
    contactIds?: bigint[],
    educationalLevelId?: number,
    allergies?: string,
  ): Promise<Student> {
    const student = await this.studentRepository.findById(studentId);
    if (!student) throw new NotFoundException('Student not found');

    student.personalInformationId = personalInformationId;
    student.status = StudentStatus.MATRICULADO;
    student.allergies = allergies;
    student.educationalLevelId = educationalLevelId;

    // Link documents
    student.submittedDocumentsId = submittedDocumentsId;

    // Link contacts
    if (contactIds) {
      student.contacts = contactIds.map((id) => new Contact({ id }));
    }

    return this.studentRepository.update(student);
  }
}
