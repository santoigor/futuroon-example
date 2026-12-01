import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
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

import { DeleteAssessmentService } from '../core/application/delete-assessment.service';

@ApiTags('Assessments')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiStandardErrors([401, 403, 500])
@Controller('assessments')
export class AssessmentsController {
  constructor(
    private readonly deleteAssessmentService: DeleteAssessmentService,
    private readonly transactionManager: ITransactionManager,
  ) {}

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'Remover avaliacao' })
  @ApiResponse({ status: 204, description: 'Avaliacao removida com sucesso' })
  @ApiStandardErrors([404])
  async delete(@Param('id') id: string): Promise<void> {
    await this.transactionManager.run(async () => {
      await this.deleteAssessmentService.execute(id);
    });
  }
}
