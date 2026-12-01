import { Module } from '@nestjs/common';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { AcademicModule } from '../../academic/infra/academic.module';
import { StudentsController } from '../api/students.controller';
import { CreateInterestedStudentService } from '../core/application/create-interested-student.service';
import { CreateManyInterestedStudentsService } from '../core/application/create-many-interested-students.service';
import { EnrollStudentService } from '../core/application/enroll-student.service';
import { UpsertEnrollStudentService } from '../core/application/upsert-enroll-student.service';
import { GetStudentService } from '../core/application/get-student.service';
import { UpdateStudentService } from '../core/application/update-student.service';
import { ListStudentsService } from '../core/application/list-students.service';
import { ListStudentsLookupService } from '../core/application/list-students-lookup.service';
import { RegisterSubmittedDocumentsService } from '../core/application/register-submitted-documents.service';
import { UpdateSubmittedDocumentsService } from '../core/application/update-submitted-documents.service';
import { RegisterContactService } from '../core/application/register-contact.service';
import { UpdateContactService } from '../core/application/update-contact.service';
import { DeleteContactService } from '../core/application/delete-contact.service';
import { ListStudentContactsService } from '../core/application/list-student-contacts.service';
import { SyncStudentContactsService } from '../core/application/sync-student-contacts.service';
import { SyncStudentEnrollmentDataService } from '../core/application/sync-student-enrollment-data.service';
import { EnrollStudentCompleteService } from '../core/application/enroll-student-complete.service';
import { EnrollManyStudentsService } from '../core/application/enroll-many-students.service';
import { UpdateStudentCompleteService } from '../core/application/update-student-complete.service';

import { IStudentRepository } from '../core/ports/student-repository.port';
import { ISubmittedDocumentsRepository } from '../core/ports/submitted-documents-repository.port';
import { IContactRepository } from '../core/ports/contact-repository.port';

import { PrismaStudentRepository } from './database/prisma-student-repository.adapter';
import { PrismaSubmittedDocumentsRepository } from './database/prisma-submitted-documents-repository.adapter';
import { PrismaContactRepository } from './database/prisma-contact-repository.adapter';
import { UsersModule } from '../../users/infra/users.module';

@Module({
  imports: [DatabaseModule, AcademicModule, UsersModule],
  controllers: [StudentsController],
  providers: [
    CreateInterestedStudentService,
    CreateManyInterestedStudentsService,
    EnrollStudentService,
    UpsertEnrollStudentService,
    GetStudentService,
    UpdateStudentService,
    ListStudentsService,
    ListStudentsLookupService,

    RegisterSubmittedDocumentsService,
    UpdateSubmittedDocumentsService,
    RegisterContactService,
    UpdateContactService,
    DeleteContactService,
    ListStudentContactsService,
    SyncStudentContactsService,
    SyncStudentEnrollmentDataService,
    EnrollStudentCompleteService,
    EnrollManyStudentsService,
    UpdateStudentCompleteService,

    {
      provide: IStudentRepository,
      useClass: PrismaStudentRepository,
    },
    {
      provide: ISubmittedDocumentsRepository,
      useClass: PrismaSubmittedDocumentsRepository,
    },
    {
      provide: IContactRepository,
      useClass: PrismaContactRepository,
    },
  ],
})
export class StudentsModule {}
