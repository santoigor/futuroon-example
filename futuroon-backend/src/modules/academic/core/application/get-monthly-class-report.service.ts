import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  IMetricsReportsRepository,
  MonthlyClassReportResult,
} from '../ports/metrics-reports-repository.port';

@Injectable()
export class GetMonthlyClassReportService {
  constructor(
    @Inject(IMetricsReportsRepository)
    private readonly repository: IMetricsReportsRepository,
  ) {}

  async execute(
    classId: string,
    year: number,
    month: number,
  ): Promise<MonthlyClassReportResult> {
    const result = await this.repository.getMonthlyClassReport(
      classId,
      year,
      month,
    );

    if (!result) {
      throw new NotFoundException('Turma não encontrada.');
    }

    return result;
  }
}
