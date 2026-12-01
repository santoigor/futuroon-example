import { DeveloperSecurityAlert } from '@/shared/infra/observability/developer-observability.service';

export function parseOptionalNumber(value?: string): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return undefined;
  }

  return parsed;
}

export function parseAlertType(
  value?: string,
): DeveloperSecurityAlert['type'] | undefined {
  if (!value) {
    return undefined;
  }

  if (
    value === 'RATE_LIMIT' ||
    value === 'AUTH_FAILURE' ||
    value === 'ACCESS_DENIED'
  ) {
    return value;
  }

  return undefined;
}
