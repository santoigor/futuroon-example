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
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';

import { Roles } from '@/shared/api/decorators/roles.decorator';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';

import { BootstrapAdminService } from '../core/application/bootstrap-admin.service';
import { GetSystemInfoService } from '../core/application/get-system-info.service';
import { GetDeveloperHealthService } from '../core/application/get-developer-health.service';
import { ListDeveloperErrorsService } from '../core/application/list-developer-errors.service';
import { ListSecurityAlertsService } from '../core/application/list-security-alerts.service';
import { BootstrapAdminRequestDto } from './dtos/bootstrap-admin-request.dto';
import { BootstrapAdminResponseDto } from './dtos/bootstrap-admin-response.dto';
import { DeveloperSystemInfoResponseDto } from './dtos/developer-system-info-response.dto';
import { DeveloperHealthResponseDto } from './dtos/developer-health-response.dto';
import { DeveloperErrorsListResponseDto } from './dtos/developer-errors-list-response.dto';
import { DeveloperSecurityAlertsListResponseDto } from './dtos/developer-security-alerts-list-response.dto';
import { DeveloperSecurityAlertsFilter } from '@/shared/infra/observability/developer-observability.service';
import {
  parseAlertType,
  parseOptionalNumber,
} from './helpers/developer-query.helper';

@ApiTags('Developer')
@ApiBearerAuth()
@Controller('developer')
@Roles(UserRole.DEVELOPER, UserRole.ADMIN)
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class DeveloperController {
  constructor(
    private readonly bootstrapAdminService: BootstrapAdminService,
    private readonly getSystemInfoService: GetSystemInfoService,
    private readonly getDeveloperHealthService: GetDeveloperHealthService,
    private readonly listDeveloperErrorsService: ListDeveloperErrorsService,
    private readonly listSecurityAlertsService: ListSecurityAlertsService,
    private readonly transactionManager: ITransactionManager,
  ) {}

  @Get('system')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Exibe informações essenciais do runtime da aplicação',
  })
  @ApiResponse({ status: 200, type: DeveloperSystemInfoResponseDto })
  @ApiStandardErrors([401, 403, 429, 500])
  getSystemInfo(): DeveloperSystemInfoResponseDto {
    const result = this.getSystemInfoService.execute();
    return DeveloperSystemInfoResponseDto.fromResult(result);
  }

  @Get('health')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Exibe resumo de saúde da aplicação para troubleshooting técnico',
  })
  @ApiResponse({ status: 200, type: DeveloperHealthResponseDto })
  @ApiStandardErrors([401, 403, 429, 500])
  async getHealth(): Promise<DeveloperHealthResponseDto> {
    const result = await this.getDeveloperHealthService.execute();
    return DeveloperHealthResponseDto.fromResult(result);
  }

  @Get('errors')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Lista últimos eventos de erro sanitizados para troubleshooting técnico',
  })
  @ApiQuery({ name: 'limit', required: false, example: 50 })
  @ApiQuery({ name: 'offset', required: false, example: 0 })
  @ApiQuery({ name: 'statusCode', required: false, example: 500 })
  @ApiResponse({ status: 200, type: DeveloperErrorsListResponseDto })
  @ApiStandardErrors([401, 403, 429, 500])
  getErrors(
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
    @Query('statusCode') statusCode?: string,
  ): DeveloperErrorsListResponseDto {
    const events = this.listDeveloperErrorsService.execute(
      parseOptionalNumber(limit),
      parseOptionalNumber(offset),
      {
        statusCode: parseOptionalNumber(statusCode),
      },
    );

    return DeveloperErrorsListResponseDto.fromResult(events);
  }

  @Get('security/alerts')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Lista alertas de segurança recentes (rate limit, falhas de auth e acessos negados)',
  })
  @ApiQuery({ name: 'limit', required: false, example: 50 })
  @ApiQuery({ name: 'offset', required: false, example: 0 })
  @ApiQuery({ name: 'statusCode', required: false, example: 429 })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: ['RATE_LIMIT', 'AUTH_FAILURE', 'ACCESS_DENIED'],
  })
  @ApiResponse({ status: 200, type: DeveloperSecurityAlertsListResponseDto })
  @ApiStandardErrors([401, 403, 429, 500])
  getSecurityAlerts(
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
    @Query('statusCode') statusCode?: string,
    @Query('type') type?: string,
  ): DeveloperSecurityAlertsListResponseDto {
    const filters: DeveloperSecurityAlertsFilter = {
      statusCode: parseOptionalNumber(statusCode),
      type: parseAlertType(type),
    };

    const alerts = this.listSecurityAlertsService.execute(
      parseOptionalNumber(limit),
      parseOptionalNumber(offset),
      filters,
    );

    return DeveloperSecurityAlertsListResponseDto.fromResult(alerts);
  }

  @Post('bootstrap-admin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Cria um administrador bootstrap somente quando ainda não existe nenhum admin',
  })
  @ApiResponse({ status: 201, type: BootstrapAdminResponseDto })
  @ApiStandardErrors([400, 401, 403, 409, 429, 500])
  async bootstrapAdmin(
    @Body() dto: BootstrapAdminRequestDto,
  ): Promise<BootstrapAdminResponseDto> {
    const result = await this.transactionManager.run(() =>
      this.bootstrapAdminService.execute({
        email: dto.email,
        name: dto.name,
        socialName: dto.socialName,
      }),
    );

    return BootstrapAdminResponseDto.fromResult(result);
  }
}
