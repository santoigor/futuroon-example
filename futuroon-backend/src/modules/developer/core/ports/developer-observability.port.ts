import {
  DeveloperErrorEvent,
  DeveloperErrorsFilter,
  DeveloperListResult,
  DeveloperSecurityAlert,
  DeveloperSecurityAlertsFilter,
} from '@/shared/infra/observability/developer-observability.service';

export abstract class IDeveloperObservabilityPort {
  abstract listErrors(
    limit?: number,
    offset?: number,
    filters?: DeveloperErrorsFilter,
  ): DeveloperListResult<DeveloperErrorEvent>;

  abstract listSecurityAlerts(
    limit?: number,
    offset?: number,
    filters?: DeveloperSecurityAlertsFilter,
  ): DeveloperListResult<DeveloperSecurityAlert>;
}
