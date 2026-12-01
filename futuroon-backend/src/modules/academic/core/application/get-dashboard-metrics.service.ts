import { Inject, Injectable } from '@nestjs/common';
import {
  DashboardMetricsResult,
  IMetricsReportsRepository,
} from '../ports/metrics-reports-repository.port';

@Injectable()
export class GetDashboardMetricsService {
  constructor(
    @Inject(IMetricsReportsRepository)
    private readonly repository: IMetricsReportsRepository,
  ) {}

  async execute(): Promise<DashboardMetricsResult> {
    return this.repository.getDashboardMetrics();
  }
}
