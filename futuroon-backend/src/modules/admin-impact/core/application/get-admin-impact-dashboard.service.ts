import { Inject, Injectable } from '@nestjs/common';
import {
  AdminImpactDashboardResult,
  AdminImpactFilters,
  IAdminImpactRepository,
} from '../ports/admin-impact-repository.port';

@Injectable()
export class GetAdminImpactDashboardService {
  constructor(
    @Inject(IAdminImpactRepository)
    private readonly repository: IAdminImpactRepository,
  ) {}

  async execute(
    filters: AdminImpactFilters,
  ): Promise<AdminImpactDashboardResult> {
    return this.repository.getDashboard(filters);
  }
}
