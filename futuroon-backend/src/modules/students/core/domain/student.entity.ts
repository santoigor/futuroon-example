import { StudentStatus } from './student-status.enum';
import { SubmittedDocuments } from './submitted-documents.entity';
import { Contact } from './contact.entity';
import { PersonalInformation } from '../../../users/core/domain/personal-information.entity';
import { EducationalLevel } from '../../../users/core/domain/educational-level.entity';

export class Student {
  id?: string;
  name?: string;
  socialName?: string;
  phone?: string;
  email?: string;
  status: StudentStatus;
  allergies?: string;
  courseOfInterestId?: bigint;
  educationalLevelId?: number;
  submittedDocumentsId?: bigint;
  personalInformationId?: string;

  submittedDocuments?: SubmittedDocuments;
  contacts?: Contact[];
  personalInformation?: PersonalInformation;
  educationalLevel?: EducationalLevel | null;

  createdAt?: Date;
  updatedAt?: Date;

  constructor(props: Partial<Student>) {
    Object.assign(this, props);
    if (!this.status) {
      this.status = StudentStatus.INTERESSADO;
    }
  }

  enroll() {
    this.status = StudentStatus.MATRICULADO;
  }
}
