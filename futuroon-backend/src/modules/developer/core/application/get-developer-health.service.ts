import { Injectable } from '@nestjs/common';
import { CheckHealthService } from '@/modules/health/core/application/check-health.service';

export interface DeveloperHealthSummaryOutput {
  status: 'ok' | 'degraded';
  database: 'up' | 'down';
  timestamp: string;
  uptimeSeconds: number;
  environment: string;
  version: string;
}

@Injectable()
export class GetDeveloperHealthService {
  constructor(private readonly checkHealthService: CheckHealthService) {}

  async execute(): Promise<DeveloperHealthSummaryOutput> {
    const ready = await this.checkHealthService.executeReady();

    return {
      status: ready.status,
      database: ready.checks.database.status,
      timestamp: ready.timestamp,
      uptimeSeconds: ready.uptimeSeconds,
      environment: ready.environment,
      version: ready.version,
    };
  }
}
