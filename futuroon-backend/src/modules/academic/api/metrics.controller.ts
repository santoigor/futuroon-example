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
import { GetDemographicsMetricsService } from '../core/application/get-demographics-metrics.service';
import { DashboardMetricsResponseDto } from './dtos/dashboard-metrics-response.dto';
import { DemographicsResponseDto } from './dtos/demographics-response.dto';

@ApiTags('Metrics')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('metrics')
export class MetricsController {
  constructor(
    private readonly getDashboardMetricsService: GetDashboardMetricsService,
    private readonly getDemographicsMetricsService: GetDemographicsMetricsService,
  ) {}

  @Get('dashboard')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({ summary: 'KPIs consolidados do dashboard' })
  @ApiResponse({ status: 200, type: DashboardMetricsResponseDto })
  @ApiStandardErrors([401, 403, 500])
  async getDashboard(): Promise<DashboardMetricsResponseDto> {
    const result = await this.getDashboardMetricsService.execute();
    return DashboardMetricsResponseDto.fromResult(result);
  }

  @Get('demographics')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR, UserRole.HUMAN_RESOURCES)
  @ApiOperation({
    summary: 'Métricas demográficas de alunos por bairro, gênero e etnia',
  })
  @ApiResponse({ status: 200, type: DemographicsResponseDto })
  @ApiStandardErrors([401, 403, 500])
  async getDemographics(): Promise<DemographicsResponseDto> {
    const result = await this.getDemographicsMetricsService.execute();
    return DemographicsResponseDto.fromResult(result);
  }
}
