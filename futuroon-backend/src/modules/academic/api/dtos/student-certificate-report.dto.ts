import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { StudentCertificateData } from '../../core/ports/metrics-reports-repository.port';

type CertificateTypeValue = 'CONCLUSION' | 'ENROLLMENT';

export class StudentCertificateQueryDto {
  @ApiProperty({ enum: ['CONCLUSION', 'ENROLLMENT'], example: 'ENROLLMENT' })
  @IsEnum(['CONCLUSION', 'ENROLLMENT'], {
    message: 'type deve ser CONCLUSION ou ENROLLMENT',
  })
  type: CertificateTypeValue;
}

class StudentCertificateStudentDto {
  @ApiProperty({ example: '4f6b706d-b998-4e34-b836-f6ab13c32f74' })
  id: string;

  @ApiProperty({ required: false, example: 'Ana Souza' })
  name?: string | null;

  @ApiProperty({ required: false, example: 'Ana S.' })
  socialName?: string | null;

  @ApiProperty({ required: false, example: 'ana@email.com' })
  email?: string | null;

  @ApiProperty({ example: 'MATRICULADO' })
  status: string;
}

class StudentCertificateEnrollmentDto {
  @ApiProperty({
    example: {
      id: '4f6b706d-b998-4e34-b836-f6ab13c32f75',
      code: 'TURMA-2026-05',
    },
  })
  class: {
    id: string;
    code: string;
  };

  @ApiProperty({
    example: {
      id: '12',
      name: 'Desenvolvimento Full Stack',
    },
  })
  course: {
    id: string;
    name: string;
  };

  @ApiProperty({ example: '2026-02-26T16:40:00.000Z' })
  enrolledAt: Date;
}

export class StudentCertificateResponseDto {
  @ApiProperty({ type: () => StudentCertificateStudentDto })
  student: StudentCertificateStudentDto;

  @ApiProperty({
    type: () => StudentCertificateEnrollmentDto,
    required: false,
    nullable: true,
  })
  enrollment?: StudentCertificateEnrollmentDto;

  static fromResult(
    result: StudentCertificateData,
  ): StudentCertificateResponseDto {
    return {
      student: result.student,
      enrollment: result.enrollment,
    };
  }
}
