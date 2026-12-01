import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import {
  InstructorDirectoryItem,
  InstructorDirectorySummary,
} from '../../core/ports/user-repository.port';

export class InstructorDirectoryItemDto {
  @ApiProperty({ example: 'uuid-1234-5678' })
  id: string;

  @ApiProperty({ example: 'João Silva' })
  name: string;

  @ApiProperty({ example: 'joao@email.com' })
  email: string;

  @ApiProperty({ example: '11999998888', nullable: true })
  phone: string | null;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-03-10T12:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({
    description: 'Total de turmas que o instrutor ministra',
    example: 3,
  })
  classesCount: number;

  @ApiProperty({ description: 'Turmas em andamento', example: 1 })
  activeClassesCount: number;

  static fromResult(item: InstructorDirectoryItem): InstructorDirectoryItemDto {
    return {
      id: item.id,
      name: item.name,
      email: item.email,
      phone: item.phone,
      isActive: item.isActive,
      createdAt: item.createdAt,
      classesCount: item.classesCount,
      activeClassesCount: item.activeClassesCount,
    };
  }
}

export class InstructorDirectorySummaryDto {
  @ApiProperty({ description: 'Total de instrutores da busca', example: 12 })
  total: number;

  @ApiProperty({ description: 'Instrutores ativos', example: 10 })
  active: number;

  @ApiProperty({
    description: 'Instrutores com ao menos uma turma',
    example: 7,
  })
  withClasses: number;
}

@ApiExtraModels(InstructorDirectoryItemDto, InstructorDirectorySummaryDto)
export class ListInstructorsDirectoryResponseDto {
  @ApiProperty({
    description: 'Lista de instrutores',
    type: () => InstructorDirectoryItemDto,
    isArray: true,
  })
  data: InstructorDirectoryItemDto[];

  @ApiProperty({ description: 'Página atual', example: 0, type: Number })
  page: number;

  @ApiProperty({ description: 'Tamanho da página', example: 10, type: Number })
  pageSize: number;

  @ApiProperty({ description: 'Total de registros', example: 25, type: Number })
  total: number;

  @ApiProperty({ description: 'Total de páginas', example: 3, type: Number })
  totalPages: number;

  @ApiProperty({
    description: 'Resumo dos instrutores, ignorando o filtro de status',
    type: () => InstructorDirectorySummaryDto,
  })
  summary: InstructorDirectorySummaryDto;

  static create(
    data: InstructorDirectoryItemDto[],
    page: number,
    pageSize: number,
    total: number,
    summary: InstructorDirectorySummary,
  ): ListInstructorsDirectoryResponseDto {
    const dto = new ListInstructorsDirectoryResponseDto();
    dto.data = data;
    dto.page = Number(page);
    dto.pageSize = Number(pageSize);
    dto.total = Number(total);
    dto.totalPages = Math.ceil(Number(total) / Number(pageSize));
    dto.summary = summary;
    return dto;
  }
}
