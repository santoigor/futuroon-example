import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { GetDashboardMetricsService } from '../core/application/get-dashboard-metrics.service';
import { ListRecentClassesService } from '../core/application/list-recent-classes.service';
import { ListClassesLiteService } from '../core/application/list-classes-lite.service';
import {
  CoordinatorClassLiteResponseDto,
  CoordinatorDashboardResponseDto,
} from './dtos/coordinator-dashboard-response.dto';

@ApiTags('Coordinator')
@ApiBearerAuth()
@Controller('coordinator')
@Roles(UserRole.ADMIN, UserRole.COORDINATOR)
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class CoordinatorController {
  constructor(
    private readonly getDashboardMetricsService: GetDashboardMetricsService,
    private readonly listRecentClassesService: ListRecentClassesService,
    private readonly listClassesLiteService: ListClassesLiteService,
  ) {}

  @Get('dashboard')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Métricas do painel do coordenador com turmas recentes',
  })
  @ApiResponse({ status: 200, type: CoordinatorDashboardResponseDto })
  @ApiStandardErrors([401, 403, 500])
  async getDashboard(): Promise<CoordinatorDashboardResponseDto> {
    const [metrics, recentClasses] = await Promise.all([
      this.getDashboardMetricsService.execute(),
      this.listRecentClassesService.execute(5),
    ]);

    return CoordinatorDashboardResponseDto.create(metrics, recentClasses);
  }

  @Get('classes/lite')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Listagem otimizada de turmas para dropdown (id, name, course)',
  })
  @ApiResponse({ status: 200, type: [CoordinatorClassLiteResponseDto] })
  @ApiStandardErrors([401, 403, 500])
  async listClassesLite(): Promise<CoordinatorClassLiteResponseDto[]> {
    const classes = await this.listClassesLiteService.execute();
    return classes.map((item) =>
      CoordinatorClassLiteResponseDto.fromResult(item),
    );
  }
}
