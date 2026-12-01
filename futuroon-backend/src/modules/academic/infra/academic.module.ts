import { Module } from '@nestjs/common';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { UsersModule } from '@/modules/users/infra/users.module';
import { PrismaCourseRepository } from './database/prisma-course-repository.adapter';
import { PrismaCourseTagRepository } from './database/prisma-course-tag-repository.adapter';
import { PrismaSyllabusRepository } from './database/prisma-syllabus-repository.adapter';
import { PrismaLessonRepository } from './database/prisma-lesson-repository.adapter';
import { PrismaAssessmentRepository } from './database/prisma-assessment-repository.adapter';
import { PrismaClassRepository } from './database/prisma-class-repository.adapter';
import { PrismaEnrollmentRepository } from './database/prisma-enrollment-repository.adapter';
import { CreateCourseService } from '../core/application/create-course.service';
import { ListCoursesService } from '../core/application/list-courses.service';
import { GetCourseService } from '../core/application/get-course.service';
import { UpdateCourseService } from '../core/application/update-course.service';
import { DeleteCourseService } from '../core/application/delete-course.service';
import { CoursesController } from '../api/courses.controller';
import { CourseTagsController } from '../api/course-tags.controller';
import { SyllabusesController } from '../api/syllabuses.controller';
import { LessonsController } from '../api/lessons.controller';
import { AssessmentsController } from '../api/assessments.controller';
import { ClassesController } from '../api/classes.controller';
import { ClassEnrollmentsController } from '../api/class-enrollments.controller';
import { MetricsController } from '../api/metrics.controller';
import { ReportsController } from '../api/reports.controller';
import { CoordinatorController } from '../api/coordinator.controller';
import { CreateCourseTagService } from '../core/application/create-course-tag.service';
import { ListCourseTagsService } from '../core/application/list-course-tags.service';
import { DeleteCourseTagService } from '../core/application/delete-course-tag.service';
import { FindCourseByNameService } from '../core/application/find-course-by-name.service';
import { ListCourseLookupService } from '../core/application/list-course-lookup.service';
import { ListSyllabusLookupService } from '../core/application/list-syllabus-lookup.service';
import { CreateSyllabusService } from '../core/application/create-syllabus.service';
import { ListSyllabusesService } from '../core/application/list-syllabuses.service';
import { GetSyllabusService } from '../core/application/get-syllabus.service';
import { UpdateSyllabusService } from '../core/application/update-syllabus.service';
import { DeleteSyllabusService } from '../core/application/delete-syllabus.service';
import { AddLessonService } from '../core/application/add-lesson.service';
import { UpdateLessonService } from '../core/application/update-lesson.service';
import { DeleteLessonService } from '../core/application/delete-lesson.service';
import { AddAssessmentService } from '../core/application/add-assessment.service';
import { DeleteAssessmentService } from '../core/application/delete-assessment.service';
import { ListClassesService } from '../core/application/list-classes.service';
import { GetClassDashboardService } from '../core/application/get-class-dashboard.service';
import { CreateClassService } from '../core/application/create-class.service';
import { UpdateClassService } from '../core/application/update-class.service';
import { UpdateClassStatusService } from '../core/application/update-class-status.service';
import { ListClassStudentsService } from '../core/application/list-class-students.service';
import { EnrollStudentInClassService } from '../core/application/enroll-student-in-class.service';
import { CancelEnrollmentService } from '../core/application/cancel-enrollment.service';
import { EnsureClassExistsService } from '../core/application/ensure-class-exists.service';
import { GetDashboardMetricsService } from '../core/application/get-dashboard-metrics.service';
import { GetDemographicsMetricsService } from '../core/application/get-demographics-metrics.service';
import { ListRecentClassesService } from '../core/application/list-recent-classes.service';
import { GetMonthlyClassReportService } from '../core/application/get-monthly-class-report.service';
import { GetStudentCertificateReportService } from '../core/application/get-student-certificate-report.service';
import { ListClassesLiteService } from '../core/application/list-classes-lite.service';
import { ISyllabusRepository } from '../core/ports/syllabus-repository.port';
import { ILessonRepository } from '../core/ports/lesson-repository.port';
import { IAssessmentRepository } from '../core/ports/assessment-repository.port';
import { IClassRepository } from '../core/ports/class-repository.port';
import { IEnrollmentRepository } from '../core/ports/enrollment-repository.port';
import { IMetricsReportsRepository } from '../core/ports/metrics-reports-repository.port';
import { PrismaMetricsReportsRepository } from './database/prisma-metrics-reports-repository.adapter';
import { IStudentStatusRepository } from '../core/ports/student-status-repository.port';
import { PrismaStudentStatusRepository } from './database/prisma-student-status-repository.adapter';
import { DeleteClassService } from '../core/application/delete-class.service';
import { ListClassesLookupService } from '../core/application/list-class-lookup.service';

@Module({
  imports: [DatabaseModule, UsersModule],
  controllers: [
    CoursesController,
    CourseTagsController,
    SyllabusesController,
    LessonsController,
    AssessmentsController,
    ClassesController,
    ClassEnrollmentsController,
    MetricsController,
    ReportsController,
    CoordinatorController,
  ],
  providers: [
    CreateCourseService,
    ListCoursesService,
    GetCourseService,
    UpdateCourseService,
    DeleteCourseService,
    CreateSyllabusService,
    ListSyllabusesService,
    GetSyllabusService,
    UpdateSyllabusService,
    DeleteSyllabusService,
    AddLessonService,
    UpdateLessonService,
    DeleteLessonService,
    AddAssessmentService,
    DeleteAssessmentService,
    ListClassesService,
    ListClassesLookupService,
    GetClassDashboardService,
    CreateClassService,
    UpdateClassService,
    UpdateClassStatusService,
    DeleteClassService,
    ListClassStudentsService,
    EnrollStudentInClassService,
    CancelEnrollmentService,
    EnsureClassExistsService,
    GetDashboardMetricsService,
    GetDemographicsMetricsService,
    ListRecentClassesService,
    GetMonthlyClassReportService,
    GetStudentCertificateReportService,
    ListClassesLiteService,
    CreateCourseTagService,
    DeleteCourseTagService,
    ListCourseTagsService,
    FindCourseByNameService,
    ListCourseLookupService,
    ListSyllabusLookupService,
    {
      provide: 'ICourseRepository',
      useClass: PrismaCourseRepository,
    },
    {
      provide: 'ICourseTagRepository',
      useClass: PrismaCourseTagRepository,
    },
    {
      provide: ISyllabusRepository,
      useClass: PrismaSyllabusRepository,
    },
    {
      provide: ILessonRepository,
      useClass: PrismaLessonRepository,
    },
    {
      provide: IAssessmentRepository,
      useClass: PrismaAssessmentRepository,
    },
    {
      provide: IClassRepository,
      useClass: PrismaClassRepository,
    },
    {
      provide: IEnrollmentRepository,
      useClass: PrismaEnrollmentRepository,
    },
    {
      provide: IMetricsReportsRepository,
      useClass: PrismaMetricsReportsRepository,
    },
    {
      provide: IStudentStatusRepository,
      useClass: PrismaStudentStatusRepository,
    },
  ],
  exports: [FindCourseByNameService],
})
export class AcademicModule {}
