import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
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
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

import { CreateSyllabusService } from '../core/application/create-syllabus.service';
import { ListSyllabusesService } from '../core/application/list-syllabuses.service';
import { GetSyllabusService } from '../core/application/get-syllabus.service';
import { GetCourseService } from '../core/application/get-course.service';
import { UpdateSyllabusService } from '../core/application/update-syllabus.service';
import { DeleteSyllabusService } from '../core/application/delete-syllabus.service';
import { AddLessonService } from '../core/application/add-lesson.service';
import { AddAssessmentService } from '../core/application/add-assessment.service';
import { ListSyllabusLookupService } from '../core/application/list-syllabus-lookup.service';

import { CreateSyllabusDto } from './dtos/create-syllabus.dto';
import { UpdateSyllabusDto } from './dtos/update-syllabus.dto';
import { CreateLessonDto } from './dtos/create-lesson.dto';
import { CreateAssessmentDto } from './dtos/create-assessment.dto';
import { ListSyllabusesQueryDto } from './dtos/list-syllabuses-query.dto';
import { SyllabusLookupResponseDto } from './dtos/syllabus-lookup-response.dto';
import {
  LessonResponseDto,
  AssessmentResponseDto,
  SyllabusResponseDto,
} from './dtos/syllabus-response.dto';
import {
  ListSyllabusesResponseDto,
  SyllabusListItemDto,
} from './dtos/list-syllabuses-response.dto';

@ApiTags('Syllabuses')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiStandardErrors([401, 403, 500])
@Controller('syllabuses')
export class SyllabusesController {
  constructor(
    private readonly createSyllabusService: CreateSyllabusService,
    private readonly listSyllabusesService: ListSyllabusesService,
    private readonly getSyllabusService: GetSyllabusService,
    private readonly getCourseService: GetCourseService,
    private readonly updateSyllabusService: UpdateSyllabusService,
    private readonly deleteSyllabusService: DeleteSyllabusService,
    private readonly addLessonService: AddLessonService,
    private readonly addAssessmentService: AddAssessmentService,
    private readonly listSyllabusLookupService: ListSyllabusLookupService,
    private readonly transactionManager: ITransactionManager,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Criar ementa' })
  @ApiResponse({
    status: 201,
    description: 'Ementa criada com sucesso',
    type: SyllabusResponseDto,
  })
  @ApiStandardErrors([400, 409])
  async create(@Body() body: CreateSyllabusDto): Promise<SyllabusResponseDto> {
    return this.transactionManager.run(async () => {
      await this.getCourseService.execute(body.courseId);
      const syllabus = await this.createSyllabusService.execute({
        title: body.title,
        description: body.description,
        totalHours: body.totalHours,
        objectives: body.objectives,
        courseId: body.courseId,
        lessons: body.lessons,
      });

      return SyllabusResponseDto.fromDomain(syllabus);
    });
  }

  @Post(':id/lessons')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Adicionar aula na ementa' })
  @ApiResponse({ status: 201, type: LessonResponseDto })
  @ApiStandardErrors([400, 404])
  async addLesson(
    @Param('id') id: string,
    @Body() body: CreateLessonDto,
  ): Promise<LessonResponseDto> {
    return this.transactionManager.run(async () => {
      await this.getSyllabusService.execute(id);
      const lesson = await this.addLessonService.execute(id, {
        title: body.title,
        description: body.description,
        duration: body.duration,
        order: body.order,
        type: body.type,
      });

      return LessonResponseDto.fromDomain(lesson);
    });
  }

  @Post(':id/assessments')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Adicionar avaliacao na ementa' })
  @ApiResponse({ status: 201, type: AssessmentResponseDto })
  @ApiStandardErrors([400, 404])
  async addAssessment(
    @Param('id') id: string,
    @Body() body: CreateAssessmentDto,
  ): Promise<AssessmentResponseDto> {
    return this.transactionManager.run(async () => {
      await this.getSyllabusService.execute(id);
      const assessment = await this.addAssessmentService.execute(id, {
        title: body.title,
        weight: body.weight,
        type: body.type,
      });

      return AssessmentResponseDto.fromDomain(assessment);
    });
  }

  @Get('lookup')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Listar ementas para lookup' })
  @ApiResponse({ status: 200, type: [SyllabusLookupResponseDto] })
  async lookup(): Promise<SyllabusLookupResponseDto[]> {
    const syllabuses = await this.listSyllabusLookupService.execute();
    return syllabuses.map((item) => SyllabusLookupResponseDto.fromDomain(item));
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Listar ementas' })
  @ApiResponse({ status: 200, type: ListSyllabusesResponseDto })
  async list(
    @Query() query: ListSyllabusesQueryDto,
  ): Promise<ListSyllabusesResponseDto> {
    const page = Number(query.page ?? 0);
    const pageSize = Number(query.pageSize ?? 10);

    const result = await this.listSyllabusesService.execute({
      page,
      pageSize,
      title: query.title,
      courseId: query.courseId,
      sortOrder: query.sortOrder ?? 'desc',
    });

    return ListSyllabusesResponseDto.create(
      result.data.map((s) => SyllabusListItemDto.fromDomain(s)),
      page,
      pageSize,
      result.total,
    );
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR, UserRole.INSTRUTOR)
  @ApiOperation({ summary: 'Detalhar ementa' })
  @ApiResponse({ status: 200, type: SyllabusResponseDto })
  @ApiStandardErrors([404])
  async get(@Param('id') id: string): Promise<SyllabusResponseDto> {
    const syllabus = await this.getSyllabusService.execute(id);
    return SyllabusResponseDto.fromDomain(syllabus);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Atualizar ementa' })
  @ApiResponse({ status: 200, type: SyllabusResponseDto })
  @ApiStandardErrors([400, 404])
  async update(
    @Param('id') id: string,
    @Body() body: UpdateSyllabusDto,
  ): Promise<SyllabusResponseDto> {
    return this.transactionManager.run(async () => {
      const rawCourseId: unknown = body.courseId;
      const courseId =
        typeof rawCourseId === 'number' ? rawCourseId : undefined;

      if (courseId !== undefined) {
        await this.getCourseService.execute(courseId);
      }

      const syllabus = await this.updateSyllabusService.execute(id, {
        title: body.title,
        description: body.description,
        totalHours: body.totalHours,
        objectives: body.objectives,
        courseId,
        lessons: body.lessons,
      });

      return SyllabusResponseDto.fromDomain(syllabus);
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Remover ementa' })
  @ApiResponse({ status: 204, description: 'Ementa removida com sucesso' })
  @ApiStandardErrors([404])
  async delete(@Param('id') id: string): Promise<void> {
    await this.transactionManager.run(async () => {
      await this.deleteSyllabusService.execute(id);
    });
  }
}
