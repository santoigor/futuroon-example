/** biome-ignore-all lint/correctness/noUnusedVariables: tipos globais consumidos por módulos do domínio */

interface DeveloperSystemResponseDto {
  version: string;
  environment: string;
  uptime: string;
  nodeVersion: string;
  platform: string;
}

interface DeveloperHealthDependencyStatus {
  status: "up" | "down" | "degraded" | string;
}

interface DeveloperHealthInfo {
  database: DeveloperHealthDependencyStatus;
  redis: DeveloperHealthDependencyStatus;
  storage: DeveloperHealthDependencyStatus;
}

interface DeveloperHealthResponseDto {
  status: "ok" | "degraded" | "down" | string;
  info?: DeveloperHealthInfo;
  database?: DeveloperHealthDependencyStatus;
  redis?: DeveloperHealthDependencyStatus;
  storage?: DeveloperHealthDependencyStatus;
}

interface DeveloperErrorLogItemDto {
  id: string;
  statusCode: number;
  message: string;
  timestamp: string;
  path: string;
}

interface DeveloperErrorsQueryParams {
  limit?: number;
  offset?: number;
  statusCode?: number;
}

interface DeveloperErrorsResponseDto {
  data: DeveloperErrorLogItemDto[];
  total: number;
}

type DeveloperSecurityAlertType =
  | "RATE_LIMIT"
  | "BRUTE_FORCE"
  | "SQL_INJECTION"
  | "XSS"
  | "SUSPICIOUS_ACTIVITY"
  | string;

interface DeveloperSecurityAlertItemDto {
  type: DeveloperSecurityAlertType;
  ip: string;
  attempts: number;
  timestamp: string;
  statusCode?: number;
}

interface DeveloperSecurityAlertsQueryParams {
  limit?: number;
  offset?: number;
  statusCode?: number;
  type?: DeveloperSecurityAlertType;
}

interface DeveloperSecurityAlertsResponseDto {
  alerts: DeveloperSecurityAlertItemDto[];
  count: number;
}

interface DeveloperBootstrapAdminInputDto {
  email: string;
  name: string;
  socialName?: string;
}

interface DeveloperBootstrapAdminResponseDto {
  userId: string;
  email: string;
  temporaryPassword: string;
  message: string;
}
