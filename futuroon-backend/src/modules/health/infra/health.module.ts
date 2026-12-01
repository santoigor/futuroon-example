import { Module } from '@nestjs/common';
import { HealthController } from '../api/health.controller';
import { CheckHealthService } from '../core/application/check-health.service';

@Module({
  controllers: [
    HealthController,
    // Controllers
  ],
  providers: [
    CheckHealthService,
    // Providers
  ],
})
export class HealthModule {}
