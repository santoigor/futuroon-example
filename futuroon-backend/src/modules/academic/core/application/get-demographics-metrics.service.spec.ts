import { GetDemographicsMetricsService } from './get-demographics-metrics.service';

describe('GetDemographicsMetricsService', () => {
  it('deve retornar dados demográficos', async () => {
    const repoMock = {
      getDemographics: jest.fn().mockResolvedValue({
        neighborhoods: [{ label: 'Centro', total: 10 }],
        genders: [{ label: 'Mulher cis', total: 7 }],
        ethnicities: [{ label: 'Parda', total: 5 }],
      }),
    } as any;

    const service = new GetDemographicsMetricsService(repoMock);

    const result = await service.execute();

    expect(result.neighborhoods[0].label).toBe('Centro');
    expect(repoMock.getDemographics).toHaveBeenCalledTimes(1);
  });
});
