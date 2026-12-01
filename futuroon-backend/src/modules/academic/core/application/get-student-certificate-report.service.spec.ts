import { BadRequestException, NotFoundException } from '@nestjs/common';
import { GetStudentCertificateReportService } from './get-student-certificate-report.service';

describe('GetStudentCertificateReportService', () => {
  it('deve retornar dados para certificado de matrícula quando status for MATRICULADO', async () => {
    const repoMock = {
      getStudentCertificateData: jest.fn().mockResolvedValue({
        student: {
          id: 'student-1',
          name: 'Ana',
          status: 'MATRICULADO',
        },
        enrollment: {
          classId: 'class-1',
          classCode: 'TURMA-1',
          enrolledAt: new Date(),
        },
      }),
    } as any;

    const service = new GetStudentCertificateReportService(repoMock);

    const result = await service.execute('student-1', 'ENROLLMENT');
    expect(result.student.id).toBe('student-1');
  });

  it('deve lançar NotFoundException quando aluno não existir', async () => {
    const repoMock = {
      getStudentCertificateData: jest.fn().mockResolvedValue(null),
    } as any;

    const service = new GetStudentCertificateReportService(repoMock);

    await expect(service.execute('missing', 'ENROLLMENT')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('deve lançar BadRequestException para CONCLUSION sem status FORMADO', async () => {
    const repoMock = {
      getStudentCertificateData: jest.fn().mockResolvedValue({
        student: {
          id: 'student-1',
          status: 'MATRICULADO',
        },
      }),
    } as any;

    const service = new GetStudentCertificateReportService(repoMock);

    await expect(service.execute('student-1', 'CONCLUSION')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('deve lançar BadRequestException para ENROLLMENT sem status MATRICULADO', async () => {
    const repoMock = {
      getStudentCertificateData: jest.fn().mockResolvedValue({
        student: {
          id: 'student-1',
          status: 'FORMADO',
        },
      }),
    } as any;

    const service = new GetStudentCertificateReportService(repoMock);

    await expect(service.execute('student-1', 'ENROLLMENT')).rejects.toThrow(
      BadRequestException,
    );
  });
});
