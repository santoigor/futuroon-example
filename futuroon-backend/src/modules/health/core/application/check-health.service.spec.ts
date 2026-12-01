import { CheckHealthService } from './check-health.service';
import type { PrismaService } from '../../../../shared/infra/database/prisma.service';

describe('CheckHealthService', () => {
  let service: CheckHealthService;
  let prismaServiceMock: Pick<PrismaService, '$queryRaw'>;

  beforeEach(() => {
    prismaServiceMock = {
      $queryRaw: jest.fn().mockResolvedValue([{ health: 1 }]),
    };

    service = new CheckHealthService(prismaServiceMock as PrismaService);
  });

  it('deve retornar liveness ok sem depender do banco', async () => {
    const result = await service.executeLive();

    expect(result.status).toBe('ok');
    expect(result.timestamp).toEqual(expect.any(String));
    expect(result).not.toHaveProperty('uptimeSeconds');
    expect(result).not.toHaveProperty('environment');
    expect(result).not.toHaveProperty('version');
  });

  it('deve retornar summary ok quando banco está disponível', async () => {
    const result = await service.executeSummary();

    expect(result.status).toBe('ok');
    expect(result.database).toBe('up');
    expect(result.timestamp).toEqual(expect.any(String));
    expect(result).not.toHaveProperty('uptimeSeconds');
    expect(result).not.toHaveProperty('environment');
    expect(result).not.toHaveProperty('version');
  });

  it('deve retornar readiness ok quando banco está disponível', async () => {
    const result = await service.executeReady();

    expect(result.status).toBe('ok');
    expect(result.timestamp).toEqual(expect.any(String));
    expect(result.uptimeSeconds).toEqual(expect.any(Number));
    expect(result.checks.app.status).toBe('up');
    expect(result.checks.database.status).toBe('up');
    expect(result.checks.database.latencyMs).toEqual(expect.any(Number));
  });

  it('deve retornar status degraded quando banco falha', async () => {
    prismaServiceMock.$queryRaw = jest
      .fn()
      .mockRejectedValue(new Error('DB indisponível'));

    service = new CheckHealthService(prismaServiceMock as PrismaService);

    const summaryResult = await service.executeSummary();
    expect(summaryResult.status).toBe('degraded');
    expect(summaryResult.database).toBe('down');

    const result = await service.executeReady();

    expect(result.status).toBe('degraded');
    expect(result.checks.database.status).toBe('down');
    expect(result.checks.database.error).toContain('DB indisponível');
  });
});
