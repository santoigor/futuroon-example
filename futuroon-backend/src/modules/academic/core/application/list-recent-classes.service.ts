import { Inject, Injectable } from '@nestjs/common';
import {
  IMetricsReportsRepository,
  RecentClassItem,
} from '../ports/metrics-reports-repository.port';

@Injectable()
export class ListRecentClassesService {
  constructor(
    @Inject(IMetricsReportsRepository)
    private readonly repository: IMetricsReportsRepository,
  ) {}

  async execute(limit = 5): Promise<RecentClassItem[]> {
    return this.repository.listRecentClasses(limit);
  }
}
