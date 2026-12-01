import { Module } from '@nestjs/common';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { AdminImpactController } from '../api/admin-impact.controller';
import { GetAdminImpactDashboardService } from '../core/application/get-admin-impact-dashboard.service';
import { GetInvestorReportService } from '../core/application/get-investor-report.service';
import { IAdminImpactRepository } from '../core/ports/admin-impact-repository.port';
import { PrismaAdminImpactRepository } from './database/prisma-admin-impact-repository.adapter';

@Module({
  imports: [DatabaseModule],
  controllers: [AdminImpactController],
  providers: [
    GetAdminImpactDashboardService,
    GetInvestorReportService,
    {
      provide: IAdminImpactRepository,
      useClass: PrismaAdminImpactRepository,
    },
  ],
})
export class AdminImpactModule {}
