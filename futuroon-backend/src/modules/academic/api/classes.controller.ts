import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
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

import { CreateClassService } from '../core/application/create-class.service';
import { ListClassesService } from '../core/application/list-classes.service';
import { GetClassDashboardService } from '../core/application/get-class-dashboard.service';
import { UpdateClassService } from '../core/application/update-class.service';
import { UpdateClassStatusService } from '../core/application/update-class-status.service';
import { GetSyllabusService } from '../core/application/get-syllabus.service';
import { GetUserByIdService } from '@/modules/users/core/application/get-user-by-id.service';
import { ListRecentClassesService } from '../core/application/list-recent-classes.service';

import { CreateClassDto } from './dtos/create-class.dto';
import { UpdateClassDto } from './dtos/update-class.dto';
import { UpdateClassStatusDto } from './dtos/update-class-status.dto';
import { ListClassesQueryDto } from './dtos/list-classes-query.dto';
import {
  ClassResponseDto,
  ClassDashboardResponseDto,
} from './dtos/class-response.dto';
import {
  ListClassesResponseDto,
  ClassListItemDto,
} from './dtos/list-classes-response.dto';
import { ClassStatus } from '../core/domain/enums/class-status.enum';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { RecentClassResponseDto } from './dtos/recent-classes-response.dto';
import { ClassLookupResponseDto } from './dtos/class-lookup-response.dto';
import { ListClassesLookupService } from '../core/application/list-class-lookup.service';
import { DeleteClassService } from '../core/application/delete-class.service';
import { DeleteClassQueryDto } from './dtos/delete-class-query.dto';
import { AppErrorDTO } from '@/shared/api/dtos/app-error.dto';

@ApiTags('Classes')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiStandardErrors([401, 403, 500])
@Controller('classes')
export class ClassesController {
  constructor(
    private readonly createClassService: CreateClassService,
    private readonly listClassesService: ListClassesService,
    private readonly getClassDashboardService: GetClassDashboardService,
    private readonly updateClassService: UpdateClassService,
    private readonly updateClassStatusService: UpdateClassStatusService,
    private readonly getSyllabusService: GetSyllabusService,
    private readonly getUserByIdService: GetUserByIdService,
    private readonly transactionManager: ITransactionManager,
    private readonly listRecentClassesService: ListRecentClassesService,
    private readonly listClassesLookupService: ListClassesLookupService,
    private readonly deleteClassService: DeleteClassService,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Listar turmas' })
  @ApiResponse({ status: 200, type: ListClassesResponseDto })
  async list(
    @Query() query: ListClassesQueryDto,
  ): Promise<ListClassesResponseDto> {
    const page = Number(query.page ?? 0);
    const pageSize = Number(query.pageSize ?? 10);

    const result = await this.listClassesService.execute({
      page,
      pageSize,
      status: query.status,
      courseId: query.courseId,
      date: query.date ? new Date(query.date) : undefined,
      sortOrder: query.sortOrder ?? 'desc',
    });

    return ListClassesResponseDto.create(
      result.data.map((item) => ClassListItemDto.fromResult(item)),
      page,
      pageSize,
      result.total,
    );
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Criar turma' })
  @ApiResponse({ status: 201, type: ClassResponseDto })
  @ApiStandardErrors([400, 404, 409])
  async create(@Body() body: CreateClassDto): Promise<ClassResponseDto> {
    return this.transactionManager.run(async () => {
      await this.getSyllabusService.execute(body.syllabusId);
      await this.getUserByIdService.execute(body.instructorId);

      const item = await this.createClassService.execute({
        code: body.code,
        startDate: new Date(body.startDate),
        endDate: new Date(body.endDate),
        startTime: body.startTime,
        endTime: body.endTime,
        daysOfWeek: body.daysOfWeek,
        room: body.room,
        capacity: body.capacity,
        status: body.status ?? ClassStatus.PLANEJADA,
        instructorId: body.instructorId,
        syllabusId: body.syllabusId,
      });

      return ClassResponseDto.fromDomain(item);
    });
  }

  @Get('recent')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Listar as 5 turmas mais recentes' })
  @ApiResponse({ status: 200, type: [RecentClassResponseDto] })
  @ApiStandardErrors([401, 403, 500])
  async listRecent(): Promise<RecentClassResponseDto[]> {
    const result = await this.listRecentClassesService.execute(5);
    return result.map((item) => RecentClassResponseDto.fromResult(item));
  }

  @Get('lookup')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Listar turmas para lookup' })
  @ApiResponse({ status: 200, type: [ClassLookupResponseDto] })
  async lookup(): Promise<ClassLookupResponseDto[]> {
    const classes = await this.listClassesLookupService.execute();

    return classes.map((classItem) =>
      ClassLookupResponseDto.fromDomain(classItem),
    );
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Dashboard da turma' })
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiResponse({ status: 200, type: ClassDashboardResponseDto })
  @ApiStandardErrors([404])
  async get(@Param('id') id: string): Promise<ClassDashboardResponseDto> {
    const result = await this.getClassDashboardService.execute(id);
    return ClassDashboardResponseDto.fromResult(result);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar turma' })
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiResponse({ status: 200, type: ClassResponseDto })
  @ApiStandardErrors([400, 404, 409])
  async update(
    @Param('id') id: string,
    @Body() body: UpdateClassDto,
  ): Promise<ClassResponseDto> {
    return this.transactionManager.run(async () => {
      if (body.syllabusId) {
        await this.getSyllabusService.execute(body.syllabusId);
      }

      if (body.instructorId) {
        await this.getUserByIdService.execute(body.instructorId);
      }

      const item = await this.updateClassService.execute(id, {
        code: body.code,
        startDate: body.startDate ? new Date(body.startDate) : undefined,
        endDate: body.endDate ? new Date(body.endDate) : undefined,
        startTime: body.startTime,
        endTime: body.endTime,
        daysOfWeek: body.daysOfWeek,
        room: body.room,
        capacity: body.capacity,
        status: body.status,
        instructorId: body.instructorId,
        syllabusId: body.syllabusId,
      });

      return ClassResponseDto.fromDomain(item);
    });
  }

  @Patch(':id/status')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar status da turma' })
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiResponse({ status: 200, type: ClassResponseDto })
  @ApiStandardErrors([400, 404])
  async updateStatus(
    @Param('id') id: string,
    @Body() body: UpdateClassStatusDto,
  ): Promise<ClassResponseDto> {
    return this.transactionManager.run(async () => {
      const item = await this.updateClassStatusService.execute(id, body.status);
      return ClassResponseDto.fromDomain(item);
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Remover turma' })
  @ApiResponse({ status: 204, description: 'Turma removida com sucesso' })
  @ApiResponse({
    status: 409,
    description:
      'Turma possui registros acadêmicos vinculados; reenviar com confirm=true',
    type: AppErrorDTO,
  })
  @ApiStandardErrors([404])
  async delete(
    @Param('id') id: string,
    @Query() query: DeleteClassQueryDto,
  ): Promise<void> {
    await this.transactionManager.run(async () => {
      await this.deleteClassService.execute(id, query.confirm ?? false);
    });
  }
}
