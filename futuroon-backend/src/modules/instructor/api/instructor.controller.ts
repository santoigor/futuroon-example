import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '@/modules/auth/api/decorators/current-user.decorator';
import type { UserPayload } from '@/modules/auth/infra/strategies/jwt.strategy';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';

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
import { InstructorAccessPolicy } from './policies/instructor-access.policy';

import { InstructorDashboardResponseDto } from './dtos/instructor-dashboard-response.dto';
import { ListInstructorClassesQueryDto } from './dtos/list-instructor-classes-query.dto';
import { InstructorClassListItemResponseDto } from './dtos/list-instructor-classes-response.dto';
import { InstructorClassDetailsResponseDto } from './dtos/instructor-class-details-response.dto';
import {
  ClassJournalResponseDto,
  CreateClassJournalDto,
} from './dtos/create-class-journal.dto';
import { InstructorClassJournalListItemResponseDto } from './dtos/list-class-journals-response.dto';
import { InstructorClassJournalDetailsResponseDto } from './dtos/get-class-journal-details-response.dto';
import {
  ClassAssessmentResponseDto,
  CreateClassAssessmentDto,
} from './dtos/create-class-assessment.dto';
import { ClassAssessmentListItemResponseDto } from './dtos/list-class-assessments-response.dto';
import { InstructorClassLessonItemResponseDto } from './dtos/instructor-class-lessons-response.dto';
import {
  CreateStudentGradesBatchDto,
  StudentGradeResponseDto,
} from './dtos/create-student-grades.dto';
import { AssessmentGradeListItemResponseDto } from './dtos/list-assessment-grades-response.dto';

@ApiTags('Instructor')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiStandardErrors([401, 403, 500])
@Controller('instructor')
export class InstructorController {
  constructor(
    private readonly getInstructorDashboardService: GetInstructorDashboardService,
    private readonly listInstructorClassesService: ListInstructorClassesService,
    private readonly getInstructorClassDetailsService: GetInstructorClassDetailsService,
    private readonly listClassJournalsService: ListClassJournalsService,
    private readonly listClassAssessmentsService: ListClassAssessmentsService,
    private readonly listAssessmentGradesService: ListAssessmentGradesService,
    private readonly createClassJournalService: CreateClassJournalService,
    private readonly getClassJournalDetailsService: GetClassJournalDetailsService,
    private readonly createClassAssessmentService: CreateClassAssessmentService,
    private readonly createStudentGradesService: CreateStudentGradesService,
    private readonly instructorAccessPolicy: InstructorAccessPolicy,
    private readonly transactionManager: ITransactionManager,
  ) {}

  @Get('dashboard')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'KPIs do dashboard do instrutor logado' })
  @ApiResponse({ status: 200, type: InstructorDashboardResponseDto })
  async getDashboard(
    @CurrentUser() user: UserPayload,
  ): Promise<InstructorDashboardResponseDto> {
    const result = await this.getInstructorDashboardService.execute(
      this.instructorAccessPolicy.resolveScopedInstructorId(user),
    );
    return InstructorDashboardResponseDto.fromResult(result);
  }

  @Get('classes')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Listar turmas do instrutor' })
  @ApiResponse({ status: 200, type: [InstructorClassListItemResponseDto] })
  async listClasses(
    @CurrentUser() user: UserPayload,
    @Query() query: ListInstructorClassesQueryDto,
  ): Promise<InstructorClassListItemResponseDto[]> {
    const result = await this.listInstructorClassesService.execute({
      instructorId: this.instructorAccessPolicy.resolveScopedInstructorId(user),
      status: query.status,
    });

    return result.map((item) =>
      InstructorClassListItemResponseDto.fromResult(item),
    );
  }

  @Get('classes/:id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Detalhar turma do instrutor com progresso e faltas',
  })
  @ApiResponse({ status: 200, type: InstructorClassDetailsResponseDto })
  @ApiStandardErrors([404])
  async getClassDetails(
    @Param('id') classId: string,
    @CurrentUser() user: UserPayload,
  ): Promise<InstructorClassDetailsResponseDto> {
    const result = await this.getInstructorClassDetailsService.execute({
      classId,
      instructorId: this.instructorAccessPolicy.resolveScopedInstructorId(user),
    });

    return InstructorClassDetailsResponseDto.fromResult(result);
  }

  @Get('classes/:id/lessons')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Listar ementa da turma com indicador de aula lançada',
  })
  @ApiResponse({ status: 200, type: [InstructorClassLessonItemResponseDto] })
  @ApiStandardErrors([404])
  async listClassLessons(
    @Param('id') classId: string,
    @CurrentUser() user: UserPayload,
  ): Promise<InstructorClassLessonItemResponseDto[]> {
    const result = await this.getInstructorClassDetailsService.execute({
      classId,
      instructorId: this.instructorAccessPolicy.resolveScopedInstructorId(user),
    });

    return result.lessons.map((lesson) =>
      InstructorClassLessonItemResponseDto.fromResult(lesson),
    );
  }

  @Get('classes/:id/journals')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Listar diários de classe da turma' })
  @ApiResponse({
    status: 200,
    type: [InstructorClassJournalListItemResponseDto],
  })
  @ApiStandardErrors([404])
  async listClassJournals(
    @Param('id') classId: string,
    @CurrentUser() user: UserPayload,
  ): Promise<InstructorClassJournalListItemResponseDto[]> {
    const result = await this.listClassJournalsService.execute({
      classId,
      instructorId: this.instructorAccessPolicy.resolveScopedInstructorId(user),
    });

    return result.map((journal) =>
      InstructorClassJournalListItemResponseDto.fromResult(journal),
    );
  }

  @Get('journals/:journalId')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Detalhar um diário de classe' })
  @ApiResponse({ status: 200, type: InstructorClassJournalDetailsResponseDto })
  @ApiStandardErrors([404])
  async getClassJournalDetails(
    @Param('journalId') journalId: string,
    @CurrentUser() user: UserPayload,
  ): Promise<InstructorClassJournalDetailsResponseDto> {
    const result = await this.getClassJournalDetailsService.execute({
      journalId,
      instructorId: this.instructorAccessPolicy.resolveScopedInstructorId(user),
    });

    if (!result) {
      throw new NotFoundException(
        'Diário de classe não encontrado para o instrutor.',
      );
    }

    return InstructorClassJournalDetailsResponseDto.fromResult(result);
  }

  @Get('classes/:id/assessments')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Listar avaliações da turma' })
  @ApiResponse({ status: 200, type: [ClassAssessmentListItemResponseDto] })
  @ApiStandardErrors([404])
  async listClassAssessments(
    @Param('id') classId: string,
    @CurrentUser() user: UserPayload,
  ): Promise<ClassAssessmentListItemResponseDto[]> {
    const result = await this.listClassAssessmentsService.execute({
      classId,
      instructorId: this.instructorAccessPolicy.resolveScopedInstructorId(user),
    });

    return result.map((assessment) =>
      ClassAssessmentListItemResponseDto.fromResult(assessment),
    );
  }

  @Post('classes/:id/journals')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Criar diário de aula com presenças da turma' })
  @ApiResponse({ status: 201, type: ClassJournalResponseDto })
  @ApiStandardErrors([400, 404])
  async createJournal(
    @Param('id') classId: string,
    @Body() body: CreateClassJournalDto,
    @CurrentUser() user: UserPayload,
  ): Promise<ClassJournalResponseDto> {
    return this.transactionManager.run(async () => {
      await this.instructorAccessPolicy.ensureClassAccess(classId, user);

      const result = await this.createClassJournalService.execute({
        classId,
        lessonId: body.lessonId,
        instructorId: user.id,
        date: new Date(body.date),
        type: body.type,
        content: body.content,
        summary: body.summary,
        observations: body.observations,
        attendances: body.attendances,
      });

      return result;
    });
  }

  @Post('classes/:id/assessments')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Criar avaliação da turma' })
  @ApiResponse({ status: 201, type: ClassAssessmentResponseDto })
  @ApiStandardErrors([400, 404])
  async createAssessment(
    @Param('id') classId: string,
    @Body() body: CreateClassAssessmentDto,
    @CurrentUser() user: UserPayload,
  ): Promise<ClassAssessmentResponseDto> {
    return this.transactionManager.run(async () => {
      await this.instructorAccessPolicy.ensureClassAccess(classId, user);

      const result = await this.createClassAssessmentService.execute({
        classId,
        title: body.title,
        type: body.type,
        date: new Date(body.date),
        weight: body.weight,
        description: body.description,
      });

      return result;
    });
  }

  @Post('assessments/:assessmentId/grades')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Lançar notas em lote para uma avaliação' })
  @ApiResponse({ status: 201, type: [StudentGradeResponseDto] })
  @ApiStandardErrors([400, 404])
  async createStudentGrades(
    @Param('assessmentId') assessmentId: string,
    @Body() body: CreateStudentGradesBatchDto,
    @CurrentUser() user: UserPayload,
  ): Promise<StudentGradeResponseDto[]> {
    return this.transactionManager.run(async () => {
      const result = await this.createStudentGradesService.execute({
        assessmentId,
        grades: body.grades,
        instructorId:
          this.instructorAccessPolicy.resolveScopedInstructorId(user),
      });

      return result.map((grade) => StudentGradeResponseDto.fromResult(grade));
    });
  }

  @Get('assessments/:assessmentId/grades')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.INSTRUTOR, UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Listar notas de uma avaliação com nomes dos alunos',
  })
  @ApiResponse({ status: 200, type: [AssessmentGradeListItemResponseDto] })
  @ApiStandardErrors([404])
  async listAssessmentGrades(
    @Param('assessmentId') assessmentId: string,
    @CurrentUser() user: UserPayload,
  ): Promise<AssessmentGradeListItemResponseDto[]> {
    const result = await this.listAssessmentGradesService.execute({
      assessmentId,
      instructorId: this.instructorAccessPolicy.resolveScopedInstructorId(user),
    });

    return result.map((grade) =>
      AssessmentGradeListItemResponseDto.fromResult(grade),
    );
  }
}
