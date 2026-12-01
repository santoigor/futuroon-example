import { ApiProperty } from '@nestjs/swagger';
import { RecentClassItem } from '../../core/ports/metrics-reports-repository.port';

class RecentClassSyllabusResponseDto {
  @ApiProperty({ example: '0ec26b36-a648-4fd8-a3b0-4f5f2f4e6766' })
  id: string;

  @ApiProperty({ example: 'Introdução à Programação' })
  title: string;
}

export class RecentClassResponseDto {
  @ApiProperty({ example: '0ec26b36-a648-4fd8-a3b0-4f5f2f4e6767' })
  id: string;

  @ApiProperty({ example: 'TURMA-2026-01' })
  code: string;

  @ApiProperty({ example: 'PLANEJADA' })
  status: string;

  @ApiProperty({ example: '2026-02-26T16:10:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-05-01T00:00:00.000Z' })
  startDate: Date;

  @ApiProperty({ example: '2026-07-01T00:00:00.000Z' })
  endDate: Date;

  @ApiProperty({ type: () => RecentClassSyllabusResponseDto })
  syllabus: RecentClassSyllabusResponseDto;

  static fromResult(result: RecentClassItem): RecentClassResponseDto {
    return {
      id: result.id,
      code: result.code,
      status: result.status,
      createdAt: result.createdAt,
      startDate: result.startDate,
      endDate: result.endDate,
      syllabus: result.syllabus,
    };
  }
}
