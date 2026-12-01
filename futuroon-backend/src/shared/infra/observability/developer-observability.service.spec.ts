import { DeveloperObservabilityService } from './developer-observability.service';

describe('DeveloperObservabilityService', () => {
  let service: DeveloperObservabilityService;

  beforeEach(() => {
    delete process.env.DEVELOPER_EVENTS_MAX;
    delete process.env.DEVELOPER_EVENTS_DEFAULT_LIMIT;
    service = new DeveloperObservabilityService();
  });

  it('deve registrar erro sanitizando dados sensíveis', () => {
    service.recordError({
      timestamp: '2026-02-18T10:00:00.000Z',
      path: '/auth/login',
      method: 'POST',
      statusCode: 401,
      error: 'Unauthorized',
      message: 'authorization: Bearer abc123 token=xyz password=123 cpf=000',
    });

    const [event] = service.listErrors().items;

    expect(event.message).toContain('<REDACTED>');
    expect(event.message).not.toContain('abc123');
    expect(event.message).not.toContain('xyz');
    expect(event.message).not.toContain('123');
    expect(event.message).not.toContain('000');
  });

  it('deve registrar e listar alertas de segurança', () => {
    service.recordSecurityAlert({
      timestamp: '2026-02-18T10:00:00.000Z',
      type: 'RATE_LIMIT',
      path: '/auth/login',
      method: 'POST',
      statusCode: 429,
      message: 'Too Many Requests',
    });

    const alerts = service.listSecurityAlerts().items;

    expect(alerts).toHaveLength(1);
    expect(alerts[0].type).toBe('RATE_LIMIT');
  });

  it('deve respeitar paginação por limit/offset', () => {
    service.recordError({
      timestamp: '2026-02-18T10:00:00.000Z',
      path: '/a',
      method: 'GET',
      statusCode: 500,
      error: 'Error A',
      message: 'Erro A',
    });
    service.recordError({
      timestamp: '2026-02-18T10:00:01.000Z',
      path: '/b',
      method: 'GET',
      statusCode: 500,
      error: 'Error B',
      message: 'Erro B',
    });
    service.recordError({
      timestamp: '2026-02-18T10:00:02.000Z',
      path: '/c',
      method: 'GET',
      statusCode: 500,
      error: 'Error C',
      message: 'Erro C',
    });

    const result = service.listErrors(1, 1);

    expect(result.items).toHaveLength(1);
    expect(result.items[0].path).toBe('/b');
    expect(result.total).toBe(3);
    expect(result.limit).toBe(1);
    expect(result.offset).toBe(1);
  });

  it('deve aplicar limite máximo de retenção configurável por env', () => {
    process.env.DEVELOPER_EVENTS_MAX = '2';
    service = new DeveloperObservabilityService();

    service.recordSecurityAlert({
      timestamp: '2026-02-18T10:00:00.000Z',
      type: 'RATE_LIMIT',
      path: '/1',
      method: 'GET',
      statusCode: 429,
      message: 'A',
    });
    service.recordSecurityAlert({
      timestamp: '2026-02-18T10:00:01.000Z',
      type: 'RATE_LIMIT',
      path: '/2',
      method: 'GET',
      statusCode: 429,
      message: 'B',
    });
    service.recordSecurityAlert({
      timestamp: '2026-02-18T10:00:02.000Z',
      type: 'RATE_LIMIT',
      path: '/3',
      method: 'GET',
      statusCode: 429,
      message: 'C',
    });

    const alerts = service.listSecurityAlerts(10, 0);
    expect(alerts.items).toHaveLength(2);
    expect(alerts.items[0].path).toBe('/3');
    expect(alerts.items[1].path).toBe('/2');
  });

  it('deve filtrar erros por statusCode', () => {
    service.recordError({
      timestamp: '2026-02-18T10:00:00.000Z',
      path: '/a',
      method: 'GET',
      statusCode: 401,
      error: 'Unauthorized',
      message: 'A',
    });
    service.recordError({
      timestamp: '2026-02-18T10:00:01.000Z',
      path: '/b',
      method: 'GET',
      statusCode: 500,
      error: 'Internal Server Error',
      message: 'B',
    });

    const result = service.listErrors(undefined, undefined, {
      statusCode: 500,
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0].statusCode).toBe(500);
    expect(result.items[0].path).toBe('/b');
    expect(result.total).toBe(1);
  });

  it('deve filtrar alertas por statusCode e type', () => {
    service.recordSecurityAlert({
      timestamp: '2026-02-18T10:00:00.000Z',
      type: 'AUTH_FAILURE',
      path: '/auth/login',
      method: 'POST',
      statusCode: 401,
      message: 'A',
    });
    service.recordSecurityAlert({
      timestamp: '2026-02-18T10:00:01.000Z',
      type: 'RATE_LIMIT',
      path: '/auth/login',
      method: 'POST',
      statusCode: 429,
      message: 'B',
    });
    service.recordSecurityAlert({
      timestamp: '2026-02-18T10:00:02.000Z',
      type: 'ACCESS_DENIED',
      path: '/users',
      method: 'GET',
      statusCode: 403,
      message: 'C',
    });

    const filteredByType = service.listSecurityAlerts(undefined, undefined, {
      type: 'RATE_LIMIT',
    });
    expect(filteredByType.items).toHaveLength(1);
    expect(filteredByType.items[0].type).toBe('RATE_LIMIT');

    const filteredByStatusAndType = service.listSecurityAlerts(
      undefined,
      undefined,
      { statusCode: 401, type: 'AUTH_FAILURE' },
    );
    expect(filteredByStatusAndType.items).toHaveLength(1);
    expect(filteredByStatusAndType.items[0].statusCode).toBe(401);
    expect(filteredByStatusAndType.items[0].type).toBe('AUTH_FAILURE');
  });
});
