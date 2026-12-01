import { Module } from '@nestjs/common';
import { DatabaseModule } from '@/shared/infra/database/database.module';

import { InstructorController } from '../api/instructor.controller';
import { StudentAcademicProfileController } from '../api/student-academic-profile.controller';

import { GetInstructorDashboardService } from '../core/application/get-instructor-dashboard.service';
import { ListInstructorClassesService } from '../core/application/list-instructor-classes.service';
import { GetInstructorClassDetailsService } from '../core/application/get-instructor-class-details.service';
import { ListClassJournalsService } from '../core/application/list-class-journals.service';
import { ListClassAssessmentsService } from '../core/application/list-class-assessments.service';
import { ListAssessmentGradesService } from '../core/application/list-assessment-grades.service';
import { CreateClassJournalService } from '../core/application/create-class-journal.service';
import { GetClassJournalDetailsService } from '../core/application/get-class-journal-details.service';
import { CreateClassAssessmentService } from '../core/application/create-class-assessment.service';
import { CreateStudentGradesService } from '../core/application/create-student-grades.service';
import { GetStudentAcademicProfileService } from '../core/application/get-student-academic-profile.service';
import { CreatePedagogicalNoteService } from '../core/application/create-pedagogical-note.service';
import { InstructorAccessPolicy } from '../api/policies/instructor-access.policy';
import { StudentProfileViewPolicy } from '../api/policies/student-profile-view.policy';

import { IInstructorRepository } from '../core/ports/instructor-repository.port';
import { PrismaInstructorRepository } from './database/prisma-instructor-repository.adapter';

@Module({
  imports: [DatabaseModule],
  controllers: [InstructorController, StudentAcademicProfileController],
  providers: [
    GetInstructorDashboardService,
    ListInstructorClassesService,
    GetInstructorClassDetailsService,
    ListClassJournalsService,
    ListClassAssessmentsService,
    ListAssessmentGradesService,
    CreateClassJournalService,
    GetClassJournalDetailsService,
    CreateClassAssessmentService,
    CreateStudentGradesService,
    GetStudentAcademicProfileService,
    CreatePedagogicalNoteService,
    InstructorAccessPolicy,
    StudentProfileViewPolicy,
    {
      provide: IInstructorRepository,
      useClass: PrismaInstructorRepository,
    },
  ],
})
export class InstructorModule {}
