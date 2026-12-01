import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CertificateType,
  IMetricsReportsRepository,
  StudentCertificateData,
} from '../ports/metrics-reports-repository.port';

@Injectable()
export class GetStudentCertificateReportService {
  constructor(
    @Inject(IMetricsReportsRepository)
    private readonly repository: IMetricsReportsRepository,
  ) {}

  async execute(
    studentId: string,
    type: CertificateType,
  ): Promise<StudentCertificateData> {
    const result = await this.repository.getStudentCertificateData(studentId);

    if (!result) {
      throw new NotFoundException('Aluno não encontrado.');
    }

    if (type === 'CONCLUSION' && result.student.status !== 'FORMADO') {
      throw new BadRequestException(
        'Declaração de conclusão exige aluno com status FORMADO.',
      );
    }

    if (type === 'ENROLLMENT' && result.student.status !== 'MATRICULADO') {
      throw new BadRequestException(
        'Declaração de matrícula exige aluno com status MATRICULADO.',
      );
    }

    return result;
  }
}
