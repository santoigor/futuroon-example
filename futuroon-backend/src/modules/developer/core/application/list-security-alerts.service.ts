import { Injectable } from '@nestjs/common';
import {
  DeveloperListResult,
  DeveloperSecurityAlertsFilter,
  DeveloperSecurityAlert,
} from '@/shared/infra/observability/developer-observability.service';
import { IDeveloperObservabilityPort } from '../ports/developer-observability.port';

@Injectable()
export class ListSecurityAlertsService {
  constructor(
    private readonly observabilityPort: IDeveloperObservabilityPort,
  ) {}

  execute(
    limit?: number,
    offset?: number,
    filters?: DeveloperSecurityAlertsFilter,
  ): DeveloperListResult<DeveloperSecurityAlert> {
    return this.observabilityPort.listSecurityAlerts(limit, offset, filters);
  }
}
