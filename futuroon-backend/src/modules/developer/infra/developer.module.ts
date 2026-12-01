import { Module } from '@nestjs/common';

import { UsersModule } from '@/modules/users/infra/users.module';
import { DatabaseModule } from '@/shared/infra/database/database.module';

import { DeveloperController } from '../api/developer.controller';
import { BootstrapAdminService } from '../core/application/bootstrap-admin.service';
import { GetSystemInfoService } from '../core/application/get-system-info.service';
import { GetDeveloperHealthService } from '../core/application/get-developer-health.service';
import { ListDeveloperErrorsService } from '../core/application/list-developer-errors.service';
import { ListSecurityAlertsService } from '../core/application/list-security-alerts.service';
import { CheckHealthService } from '@/modules/health/core/application/check-health.service';
import { IDeveloperObservabilityPort } from '../core/ports/developer-observability.port';
import { DeveloperObservabilityAdapter } from './developer-observability.adapter';

@Module({
  imports: [UsersModule, DatabaseModule],
  controllers: [DeveloperController],
  providers: [
    BootstrapAdminService,
    GetSystemInfoService,
    GetDeveloperHealthService,
    ListDeveloperErrorsService,
    ListSecurityAlertsService,
    CheckHealthService,
    {
      provide: IDeveloperObservabilityPort,
      useClass: DeveloperObservabilityAdapter,
    },
  ],
})
export class DeveloperModule {}
