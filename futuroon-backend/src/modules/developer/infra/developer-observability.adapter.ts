import { Injectable } from '@nestjs/common';
import {
  DeveloperErrorEvent,
  DeveloperErrorsFilter,
  DeveloperListResult,
  DeveloperObservabilityService,
  DeveloperSecurityAlert,
  DeveloperSecurityAlertsFilter,
} from '@/shared/infra/observability/developer-observability.service';
import { IDeveloperObservabilityPort } from '../core/ports/developer-observability.port';

@Injectable()
export class DeveloperObservabilityAdapter implements IDeveloperObservabilityPort {
  constructor(
    private readonly observabilityService: DeveloperObservabilityService,
  ) {}

  listErrors(
    limit?: number,
    offset?: number,
    filters?: DeveloperErrorsFilter,
  ): DeveloperListResult<DeveloperErrorEvent> {
    return this.observabilityService.listErrors(limit, offset, filters);
  }

  listSecurityAlerts(
    limit?: number,
    offset?: number,
    filters?: DeveloperSecurityAlertsFilter,
  ): DeveloperListResult<DeveloperSecurityAlert> {
    return this.observabilityService.listSecurityAlerts(limit, offset, filters);
  }
}
