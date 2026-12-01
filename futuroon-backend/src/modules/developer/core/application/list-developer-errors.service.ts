import { Injectable } from '@nestjs/common';
import {
  DeveloperErrorEvent,
  DeveloperErrorsFilter,
  DeveloperListResult,
} from '@/shared/infra/observability/developer-observability.service';
import { IDeveloperObservabilityPort } from '../ports/developer-observability.port';

@Injectable()
export class ListDeveloperErrorsService {
  constructor(
    private readonly observabilityPort: IDeveloperObservabilityPort,
  ) {}

  execute(
    limit?: number,
    offset?: number,
    filters?: DeveloperErrorsFilter,
  ): DeveloperListResult<DeveloperErrorEvent> {
    return this.observabilityPort.listErrors(limit, offset, filters);
  }
}
