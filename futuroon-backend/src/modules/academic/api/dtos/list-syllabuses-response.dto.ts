import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { Syllabus } from '../../core/domain/syllabus.entity';

export class SyllabusListItemDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Desenvolvimento Web - Noite' })
  title: string;

  @ApiProperty({ example: 120 })
  totalHours: number;

  @ApiProperty({ example: 1 })
  courseId: number;

  @ApiProperty({ example: '2026-02-13T10:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-02-13T10:00:00Z' })
  updatedAt: Date;

  static fromDomain(domain: Syllabus): SyllabusListItemDto {
    const dto = new SyllabusListItemDto();
    dto.id = domain.id!;
    dto.title = domain.title;
    dto.totalHours = domain.totalHours;
    dto.courseId = Number(domain.courseId);
    dto.createdAt = domain.createdAt!;
    dto.updatedAt = domain.updatedAt!;
    return dto;
  }
}

@ApiExtraModels(SyllabusListItemDto)
export class ListSyllabusesResponseDto {
  @ApiProperty({ type: () => SyllabusListItemDto, isArray: true })
  data: SyllabusListItemDto[];

  @ApiProperty({ example: 0, type: Number })
  page: number;

  @ApiProperty({ example: 10, type: Number })
  pageSize: number;

  @ApiProperty({ example: 25, type: Number })
  total: number;

  @ApiProperty({ example: 3, type: Number })
  totalPages: number;

  static create(
    data: SyllabusListItemDto[],
    page: number,
    pageSize: number,
    total: number,
  ): ListSyllabusesResponseDto {
    const dto = new ListSyllabusesResponseDto();
    dto.data = data;
    dto.page = Number(page);
    dto.pageSize = Number(pageSize);
    dto.total = Number(total);
    dto.totalPages = Math.ceil(Number(total) / Number(pageSize));
    return dto;
  }
}
