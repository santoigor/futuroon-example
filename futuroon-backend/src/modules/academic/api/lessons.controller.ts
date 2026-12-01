import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Put,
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

import { UpdateLessonService } from '../core/application/update-lesson.service';
import { DeleteLessonService } from '../core/application/delete-lesson.service';
import { UpdateLessonDto } from './dtos/update-lesson.dto';
import { LessonResponseDto } from './dtos/syllabus-response.dto';

@ApiTags('Lessons')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiStandardErrors([401, 403, 500])
@Controller('lessons')
export class LessonsController {
  constructor(
    private readonly updateLessonService: UpdateLessonService,
    private readonly deleteLessonService: DeleteLessonService,
    private readonly transactionManager: ITransactionManager,
  ) {}

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Atualizar aula' })
  @ApiResponse({ status: 200, type: LessonResponseDto })
  @ApiStandardErrors([400, 404])
  async update(
    @Param('id') id: string,
    @Body() body: UpdateLessonDto,
  ): Promise<LessonResponseDto> {
    return this.transactionManager.run(async () => {
      const lesson = await this.updateLessonService.execute(id, {
        title: body.title,
        description: body.description,
        duration: body.duration,
        order: body.order,
        type: body.type,
      });

      return LessonResponseDto.fromDomain(lesson);
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Remover aula' })
  @ApiResponse({ status: 204, description: 'Aula removida com sucesso' })
  @ApiStandardErrors([404])
  async delete(@Param('id') id: string): Promise<void> {
    await this.transactionManager.run(async () => {
      await this.deleteLessonService.execute(id);
    });
  }
}
