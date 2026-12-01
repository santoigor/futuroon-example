import { Injectable } from '@nestjs/common';

export interface DeveloperSystemInfo {
  timestamp: string;
  uptimeSeconds: number;
  environment: string;
  version: string;
  nodeVersion: string;
  pid: number;
}

@Injectable()
export class GetSystemInfoService {
  execute(): DeveloperSystemInfo {
    return {
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      environment: this.getEnvironmentLabel(),
      version:
        process.env.API_VERSION ?? process.env.npm_package_version ?? 'unknown',
      nodeVersion: process.version,
      pid: process.pid,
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
}
