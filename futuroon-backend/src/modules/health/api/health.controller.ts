import { CheckHealthService } from '../core/application/check-health.service';
import {
  ApiHealthSummaryDTO,
  ApiLiveStatusDTO,
  ApiStatusDTO,
} from './dtos/api-status.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { ApiStandardErrors } from '../../../shared/api/decorators/api-standard-errors.decorator';
import { Controller, Get, HttpStatus, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../../../shared/api/guards/jwt-auth.guard';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly checkHealthService: CheckHealthService) {}

  @Get()
  @SkipThrottle()
  @ApiOperation({ summary: 'Resumo da saúde da API' })
  @ApiResponse({
    status: 200,
    description: 'API saudável',
    type: ApiHealthSummaryDTO,
  })
  @ApiResponse({
    status: 503,
    description: 'API degradada (dependência crítica indisponível)',
    type: ApiHealthSummaryDTO,
  })
  @ApiStandardErrors([429, 500])
  async getSummary(
    @Res({ passthrough: true }) res: Response,
  ): Promise<ApiHealthSummaryDTO> {
    const healthStatus = await this.checkHealthService.executeSummary();

    if (healthStatus.status !== 'ok') {
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
    }

    return healthStatus;
  }

  @Get('live')
  @SkipThrottle()
  @ApiOperation({ summary: 'Liveness: processo da API está ativo' })
  @ApiResponse({
    status: 200,
    description: 'Processo está vivo e respondendo',
    type: ApiLiveStatusDTO,
  })
  @ApiStandardErrors([429, 500])
  async getLive(): Promise<ApiLiveStatusDTO> {
    return await this.checkHealthService.executeLive();
  }

  @Get('ready')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Readiness: API pronta para receber tráfego' })
  @ApiResponse({ status: 200, description: 'API pronta', type: ApiStatusDTO })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({
    status: 503,
    description: 'API não pronta (dependência crítica indisponível)',
    type: ApiStatusDTO,
  })
  @ApiStandardErrors([401, 429, 500])
  async getReady(
    @Res({ passthrough: true }) res: Response,
  ): Promise<ApiStatusDTO> {
    const healthStatus = await this.checkHealthService.executeReady();

    if (healthStatus.status !== 'ok') {
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
    }

    return healthStatus;
  }
}
