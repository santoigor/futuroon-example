import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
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
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { GetAdminImpactDashboardService } from '../core/application/get-admin-impact-dashboard.service';
import { GetInvestorReportService } from '../core/application/get-investor-report.service';
import { ImpactDashboardQueryDto } from './dtos/impact-dashboard-query.dto';
import { ImpactDashboardResponseDto } from './dtos/impact-dashboard-response.dto';
import {
  InvestorReportResponseDto,
  ReportConfigDto,
} from './dtos/investor-report.dto';

@ApiTags('Admin Impact')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('admin/impact')
export class AdminImpactController {
  constructor(
    private readonly getAdminImpactDashboardService: GetAdminImpactDashboardService,
    private readonly getInvestorReportService: GetInvestorReportService,
  ) {}

  @Get('dashboard')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.HUMAN_RESOURCES)
  @ApiOperation({
    summary: 'Painel de impacto consolidado para administração',
  })
  @ApiResponse({ status: 200, type: ImpactDashboardResponseDto })
  @ApiStandardErrors([400, 401, 403, 500])
  async getDashboard(
    @Query() query: ImpactDashboardQueryDto,
  ): Promise<ImpactDashboardResponseDto> {
    const result = await this.getAdminImpactDashboardService.execute({
      courseId: query.courseId ? BigInt(query.courseId) : undefined,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
    });

    return ImpactDashboardResponseDto.fromResult(result);
  }

  @Post('reports/investor')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.HUMAN_RESOURCES)
  @ApiOperation({
    summary: 'Relatório estruturado para investidor (JSON)',
    description:
      'Retorna apenas os blocos solicitados para o frontend gerar o PDF externamente.',
  })
  @ApiResponse({ status: 200, type: InvestorReportResponseDto })
  @ApiStandardErrors([400, 401, 403, 500])
  async getInvestorReport(
    @Body() body: ReportConfigDto,
  ): Promise<InvestorReportResponseDto> {
    const result = await this.getInvestorReportService.execute({
      courseId: body.courseId ? BigInt(body.courseId) : undefined,
      startDate: body.startDate ? new Date(body.startDate) : undefined,
      endDate: body.endDate ? new Date(body.endDate) : undefined,
      includeProjectMetrics: body.includeProjectMetrics ?? false,
      includeStudentMetrics: body.includeStudentMetrics ?? false,
      includeInstructorPerformance: body.includeInstructorPerformance ?? false,
    });

    return InvestorReportResponseDto.fromResult(result);
  }
}
