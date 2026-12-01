import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { UseGuards } from '@nestjs/common';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { JwtAuthGuard } from '@/shared/api/guards/jwt-auth.guard';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';

import { CreateCourseService } from '../core/application/create-course.service';
import { ListCoursesService } from '../core/application/list-courses.service';
import { GetCourseService } from '../core/application/get-course.service';
import { UpdateCourseService } from '../core/application/update-course.service';
import { DeleteCourseService } from '../core/application/delete-course.service';
import { ListCourseLookupService } from '../core/application/list-course-lookup.service';
import { CreateCourseDto } from './dtos/create-course.dto';
import { CourseResponseDto } from './dtos/course-response.dto';
import { CourseLookupResponseDto } from './dtos/course-lookup-response.dto';
import { ListCoursesQueryDto } from './dtos/list-courses-query.dto';

@ApiTags('Courses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiStandardErrors([401, 403, 500])
@Controller('courses')
export class CoursesController {
  constructor(
    private readonly createCourseService: CreateCourseService,
    private readonly listCoursesService: ListCoursesService,
    private readonly getCourseService: GetCourseService,
    private readonly updateCourseService: UpdateCourseService,
    private readonly deleteCourseService: DeleteCourseService,
    private readonly listCourseLookupService: ListCourseLookupService,
    private readonly transactionManager: ITransactionManager,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Criar módulo' })
  @ApiResponse({ status: 201, type: CourseResponseDto })
  async create(@Body() body: CreateCourseDto): Promise<CourseResponseDto> {
    const course = await this.transactionManager.run(() =>
      this.createCourseService.execute({
        name: body.name,
        tagIds: body.tagIds,
      }),
    );
    return CourseResponseDto.fromDomain(course);
  }

  @Get('lookup')
  @HttpCode(HttpStatus.OK)
  @Roles(
    UserRole.ADMIN,
    UserRole.COORDINATOR,
    UserRole.INSTRUTOR,
    UserRole.HUMAN_RESOURCES,
  )
  @ApiOperation({ summary: 'Listar módulos para lookup' })
  @ApiResponse({ status: 200, type: [CourseLookupResponseDto] })
  async lookup(
    @Query() query: ListCoursesQueryDto,
  ): Promise<CourseLookupResponseDto[]> {
    const courses = await this.listCourseLookupService.execute({
      sortOrder: query.sortOrder ?? 'asc',
    });
    return courses.map((course) => CourseLookupResponseDto.fromDomain(course));
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR, UserRole.INSTRUTOR)
  @ApiOperation({ summary: 'Listar módulos' })
  @ApiResponse({ status: 200, type: [CourseResponseDto] })
  async list(
    @Query() query: ListCoursesQueryDto,
  ): Promise<CourseResponseDto[]> {
    const courses = await this.listCoursesService.execute({
      sortOrder: query.sortOrder ?? 'asc',
    });
    return courses.map((c) => CourseResponseDto.fromDomain(c));
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR, UserRole.INSTRUTOR)
  @ApiOperation({ summary: 'Detalhar módulo' })
  @ApiResponse({ status: 200, type: CourseResponseDto })
  async get(@Param('id', ParseIntPipe) id: number): Promise<CourseResponseDto> {
    const course = await this.getCourseService.execute(id);
    return CourseResponseDto.fromDomain(course);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Atualizar módulo' })
  @ApiResponse({ status: 200, type: CourseResponseDto })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: CreateCourseDto,
  ): Promise<CourseResponseDto> {
    const course = await this.transactionManager.run(() =>
      this.updateCourseService.execute(id, {
        name: body.name,
        tagIds: body.tagIds,
      }),
    );
    return CourseResponseDto.fromDomain(course);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Remover módulo' })
  @ApiResponse({ status: 204, description: 'Módulo removido com sucesso' })
  async delete(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.transactionManager.run(() =>
      this.deleteCourseService.execute(id),
    );
  }
}
