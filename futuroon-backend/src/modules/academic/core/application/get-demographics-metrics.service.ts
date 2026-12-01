import { Inject, Injectable } from '@nestjs/common';
import {
  DemographicsResult,
  IMetricsReportsRepository,
} from '../ports/metrics-reports-repository.port';

@Injectable()
export class GetDemographicsMetricsService {
  constructor(
    @Inject(IMetricsReportsRepository)
    private readonly repository: IMetricsReportsRepository,
  ) {}

  async execute(): Promise<DemographicsResult> {
    return this.repository.getDemographics();
  }
}
