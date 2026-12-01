import { Injectable } from '@nestjs/common';

export interface DeveloperErrorEvent {
  timestamp: string;
  path: string;
  method: string;
  statusCode: number;
  error: string;
  message: string;
}

export interface DeveloperSecurityAlert {
  timestamp: string;
  type: 'RATE_LIMIT' | 'AUTH_FAILURE' | 'ACCESS_DENIED';
  path: string;
  method: string;
  statusCode: number;
  message: string;
}

export interface DeveloperErrorsFilter {
  statusCode?: number;
}

export interface DeveloperSecurityAlertsFilter {
  statusCode?: number;
  type?: DeveloperSecurityAlert['type'];
}

export interface DeveloperListResult<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

const MAX_EVENTS = 300;
const DEFAULT_LIST_LIMIT = 50;
const MAX_LIST_LIMIT = 500;

@Injectable()
export class DeveloperObservabilityService {
  private readonly errorEvents: DeveloperErrorEvent[] = [];
  private readonly securityAlerts: DeveloperSecurityAlert[] = [];
  private readonly maxEvents: number;
  private readonly defaultLimit: number;

  constructor() {
    this.maxEvents = this.readPositiveInt('DEVELOPER_EVENTS_MAX', MAX_EVENTS);
    this.defaultLimit = this.readPositiveInt(
      'DEVELOPER_EVENTS_DEFAULT_LIMIT',
      DEFAULT_LIST_LIMIT,
    );
  }

  recordError(event: DeveloperErrorEvent): void {
    this.errorEvents.unshift({
      ...event,
      message: this.sanitize(event.message),
      error: this.sanitize(event.error),
    });

    if (this.errorEvents.length > this.maxEvents) {
      this.errorEvents.pop();
    }
  }

  recordSecurityAlert(alert: DeveloperSecurityAlert): void {
    this.securityAlerts.unshift({
      ...alert,
      message: this.sanitize(alert.message),
    });

    if (this.securityAlerts.length > this.maxEvents) {
      this.securityAlerts.pop();
    }
  }

  listErrors(
    limit?: number,
    offset?: number,
    filters?: DeveloperErrorsFilter,
  ): DeveloperListResult<DeveloperErrorEvent> {
    const resolvedLimit = this.resolveLimit(limit);
    const resolvedOffset = this.resolveOffset(offset);
    const filtered = this.errorEvents.filter((event) => {
      if (
        typeof filters?.statusCode === 'number' &&
        event.statusCode !== filters.statusCode
      ) {
        return false;
      }

      return true;
    });

    return {
      items: filtered.slice(resolvedOffset, resolvedOffset + resolvedLimit),
      total: filtered.length,
      limit: resolvedLimit,
      offset: resolvedOffset,
    };
  }

  listSecurityAlerts(
    limit?: number,
    offset?: number,
    filters?: DeveloperSecurityAlertsFilter,
  ): DeveloperListResult<DeveloperSecurityAlert> {
    const resolvedLimit = this.resolveLimit(limit);
    const resolvedOffset = this.resolveOffset(offset);
    const filtered = this.securityAlerts.filter((event) => {
      if (
        typeof filters?.statusCode === 'number' &&
        event.statusCode !== filters.statusCode
      ) {
        return false;
      }

      if (filters?.type && event.type !== filters.type) {
        return false;
      }

      return true;
    });

    return {
      items: filtered.slice(resolvedOffset, resolvedOffset + resolvedLimit),
      total: filtered.length,
      limit: resolvedLimit,
      offset: resolvedOffset,
    };
  }

  private sanitize(text: string): string {
    if (!text) return text;

    return text
      .replace(/(authorization\s*:\s*)[^,;\n]+/gi, '$1<REDACTED>')
      .replace(/(bearer\s+)[a-z0-9\-_.]+/gi, '$1<REDACTED>')
      .replace(/(token\s*[=:]\s*)[^\s,;]+/gi, '$1<REDACTED>')
      .replace(/(password\s*[=:]\s*)[^\s,;]+/gi, '$1<REDACTED>')
      .replace(/(cpf\s*[=:]\s*)[^\s,;]+/gi, '$1<REDACTED>')
      .slice(0, 500);
  }

  private readPositiveInt(envKey: string, fallback: number): number {
    const raw = process.env[envKey];

    if (!raw) {
      return fallback;
    }

    const parsed = Number(raw);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      return fallback;
    }

    return parsed;
  }

  private resolveLimit(limit?: number): number {
    const candidate =
      typeof limit === 'number' && Number.isFinite(limit)
        ? Math.floor(limit)
        : this.defaultLimit;

    if (candidate <= 0) {
      return this.defaultLimit;
    }

    return Math.min(candidate, MAX_LIST_LIMIT);
  }

  private resolveOffset(offset?: number): number {
    if (typeof offset !== 'number' || !Number.isFinite(offset)) {
      return 0;
    }

    return Math.max(0, Math.floor(offset));
  }
}
