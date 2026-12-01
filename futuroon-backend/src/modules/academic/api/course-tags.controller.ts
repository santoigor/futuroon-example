import {
  Controller,
  Get,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Delete,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';
import { CreateCourseTagService } from '../core/application/create-course-tag.service';
import { ListCourseTagsService } from '../core/application/list-course-tags.service';
import { DeleteCourseTagService } from '../core/application/delete-course-tag.service';
import { CreateCourseTagDto } from './dtos/create-course-tag.dto';
import { CourseTagResponseDto } from './dtos/course-response.dto';
import { ListCourseTagsQueryDto } from './dtos/list-course-tags-query.dto';

@ApiTags('CourseTags')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiStandardErrors([401, 403, 500])
@Controller('course-tags')
export class CourseTagsController {
  constructor(
    private readonly createTag: CreateCourseTagService,
    private readonly listTags: ListCourseTagsService,
    private readonly deleteTag: DeleteCourseTagService,
    private readonly transactionManager: ITransactionManager,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Criar tag de módulo' })
  @ApiResponse({ status: 201, type: CourseTagResponseDto })
  async create(
    @Body() body: CreateCourseTagDto,
  ): Promise<CourseTagResponseDto> {
    const tag = await this.transactionManager.run(() =>
      this.createTag.execute({ name: body.name }),
    );
    return CourseTagResponseDto.fromDomain(tag);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR, UserRole.INSTRUTOR)
  @ApiOperation({ summary: 'Listar tags de módulo' })
  @ApiResponse({ status: 200, type: [CourseTagResponseDto] })
  async list(
    @Query() query: ListCourseTagsQueryDto,
  ): Promise<CourseTagResponseDto[]> {
    const tags = await this.listTags.execute({
      sortOrder: query.sortOrder ?? 'asc',
    });
    return tags.map((t) => CourseTagResponseDto.fromDomain(t));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Remover tag de módulo' })
  @ApiResponse({ status: 204, description: 'Tag removida com sucesso' })
  async delete(@Param('id', ParseIntPipe) id: number) {
    await this.transactionManager.run(() => this.deleteTag.execute(id));
  }
}
