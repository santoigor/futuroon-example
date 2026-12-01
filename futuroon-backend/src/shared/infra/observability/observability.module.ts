import { Global, Module } from '@nestjs/common';
import { DeveloperObservabilityService } from './developer-observability.service';

@Global()
@Module({
  providers: [DeveloperObservabilityService],
  exports: [DeveloperObservabilityService],
})
export class ObservabilityModule {}
