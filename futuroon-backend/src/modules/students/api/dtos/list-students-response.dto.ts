import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { Student } from '../../core/domain/student.entity';
import { EducationalLevel } from '@/modules/users/core/domain/educational-level.entity';

class StudentListEducationalLevelResponseDto {
  @ApiProperty({ example: 1 }) id: number;
  @ApiProperty({ example: 'Médio Completo' }) level: string;

  static fromEntity(
    entity: EducationalLevel,
  ): StudentListEducationalLevelResponseDto {
    const dto = new StudentListEducationalLevelResponseDto();
    dto.id = entity.id!;
    dto.level = entity.level;
    return dto;
  }
}

export class StudentListItemDto {
  @ApiProperty({
    description: 'ID único do aluno',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id: string;

  @ApiProperty({
    description: 'Nome completo do aluno',
    example: 'João da Silva',
  })
  name: string;

  @ApiProperty({
    description: 'Nome social do aluno',
    example: 'João da Silva',
    required: false,
  })
  socialName?: string;

  @ApiProperty({
    description: 'Telefone de contato do aluno',
    example: '+55 11 91234-5678',
  })
  phone?: string;

  @ApiProperty({
    description: 'Email do aluno',
    example: 'joao.silva@example.com',
  })
  email?: string;

  @ApiProperty({
    description: 'Status do aluno',
    example: 'INTERESSADO',
    enum: ['INTERESSADO', 'MATRICULADO', 'DESISTENTE', 'CONCLUIDO'],
  })
  status: string;

  @ApiProperty({
    description: 'Nível educacional do aluno',
    required: false,
    type: () => StudentListEducationalLevelResponseDto,
  })
  educationalLevel?: StudentListEducationalLevelResponseDto;

  @ApiProperty({
    description: 'Data de criação do registro',
    type: Date,
    example: '2026-02-02T10:30:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Data da última atualização',
    type: Date,
    example: '2026-02-02T15:45:00Z',
  })
  updatedAt: Date;

  static fromEntity(student: Student): StudentListItemDto {
    const dto = new StudentListItemDto();
    dto.id = student.id!;
    dto.name = student.name || '';
    dto.socialName = student.socialName || undefined;
    dto.phone = student.phone || '';
    dto.email = student.email || '';
    dto.status = student.status;
    if (student.educationalLevel) {
      dto.educationalLevel = StudentListEducationalLevelResponseDto.fromEntity(
        student.educationalLevel,
      );
    }
    dto.createdAt = student.createdAt!;
    dto.updatedAt = student.updatedAt!;
    return dto;
  }
}

@ApiExtraModels(StudentListItemDto, StudentListEducationalLevelResponseDto)
export class ListStudentsResponseDto {
  @ApiProperty({
    description: 'Lista de alunos',
    type: () => StudentListItemDto,
    isArray: true,
  })
  data: StudentListItemDto[];

  @ApiProperty({
    description: 'Página atual',
    example: 0,
    type: Number,
  })
  page: number;

  @ApiProperty({
    description: 'Tamanho da página',
    example: 10,
    type: Number,
  })
  pageSize: number;

  @ApiProperty({
    description: 'Total de registros',
    example: 25,
    type: Number,
  })
  total: number;

  @ApiProperty({
    description: 'Total de páginas',
    example: 3,
    type: Number,
  })
  totalPages: number;

  static create(
    data: StudentListItemDto[],
    page: number,
    pageSize: number,
    total: number,
  ): ListStudentsResponseDto {
    const dto = new ListStudentsResponseDto();
    dto.data = data;
    dto.page = Number(page);
    dto.pageSize = Number(pageSize);
    dto.total = Number(total);
    dto.totalPages = Math.ceil(Number(total) / Number(pageSize));
    return dto;
  }
}
