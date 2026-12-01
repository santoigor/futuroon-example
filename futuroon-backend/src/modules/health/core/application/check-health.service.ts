import { Injectable } from '@nestjs/common';
import {
  ApiHealthSummaryDTO,
  ApiLiveStatusDTO,
  ApiStatusDTO,
  HealthComponentStatusDTO,
} from '../../api/dtos/api-status.dto';
import { PrismaService } from '../../../../shared/infra/database/prisma.service';

@Injectable()
export class CheckHealthService {
  constructor(private readonly prismaService: PrismaService) {}

  async executeLive(): Promise<ApiLiveStatusDTO> {
    return Promise.resolve({
      status: 'ok',
      ...this.getPublicStatusMetadata(),
    });
  }

  async executeSummary(): Promise<ApiHealthSummaryDTO> {
    const databaseCheck = await this.checkDatabaseHealth();
    const isHealthy = databaseCheck.status === 'up';

    return {
      status: isHealthy ? 'ok' : 'degraded',
      database: databaseCheck.status,
      ...this.getPublicStatusMetadata(),
    };
  }

  async executeReady(): Promise<ApiStatusDTO> {
    const databaseCheck = await this.checkDatabaseHealth();
    const appCheck: HealthComponentStatusDTO = { status: 'up' };
    const isHealthy = databaseCheck.status === 'up';

    return {
      status: isHealthy ? 'ok' : 'degraded',
      ...this.getInternalStatusMetadata(),
      checks: {
        app: appCheck,
        database: databaseCheck,
      },
    };
  }

  private getPublicStatusMetadata() {
    return {
      timestamp: new Date().toISOString(),
    };
  }

  private getInternalStatusMetadata() {
    return {
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      environment: this.getEnvironmentLabel(),
      version:
        process.env.API_VERSION ?? process.env.npm_package_version ?? 'unknown',
    };
  }

  private getEnvironmentLabel(): 'dev' | 'staging' | 'prod' {
    const nodeEnv = process.env.NODE_ENV;

    if (nodeEnv === 'production') {
      return 'prod';
    }

    if (nodeEnv === 'staging' || nodeEnv === 'homologation') {
      return 'staging';
    }

    return 'dev';
  }

  private async checkDatabaseHealth(): Promise<HealthComponentStatusDTO> {
    const startedAt = performance.now();

    try {
      await this.withTimeout(
        this.prismaService.$queryRaw`SELECT 1`,
        2_000,
        'Timeout na conexão com o banco de dados',
      );

      const latencyMs = Number((performance.now() - startedAt).toFixed(2));

      return {
        status: 'up',
        latencyMs,
      };
    } catch (error) {
      const latencyMs = Number((performance.now() - startedAt).toFixed(2));
      const errorMessage =
        error instanceof Error ? error.message : 'Falha desconhecida no banco';

      return {
        status: 'down',
        latencyMs,
        error: errorMessage,
      };
    }
  }

  private async withTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number,
    timeoutMessage: string,
  ): Promise<T> {
    const timeoutPromise = new Promise<never>((_, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error(timeoutMessage));
      }, timeoutMs);

      timeoutId.unref();
    });

    return Promise.race([promise, timeoutPromise]);
  }
}
