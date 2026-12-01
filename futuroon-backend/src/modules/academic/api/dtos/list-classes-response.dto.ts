import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { ClassListData } from '../../core/ports/class-repository.port';

export class ClassListItemDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'WEB-2025-01' })
  code: string;

  @ApiProperty({ example: '2026-03-01T00:00:00.000Z' })
  startDate: Date;

  @ApiProperty({ example: '2026-06-30T00:00:00.000Z' })
  endDate: Date;

  @ApiProperty({ example: '19:00' })
  startTime: string;

  @ApiProperty({ example: '22:00' })
  endTime: string;

  @ApiProperty({ example: [1, 3, 5], type: [Number] })
  daysOfWeek: number[];

  @ApiProperty({ example: 'Sala 101', required: false })
  room?: string;

  @ApiProperty({ example: 30 })
  capacity: number;

  @ApiProperty({ example: 'PLANEJADA' })
  status: string;

  @ApiProperty({ example: 'uuid' })
  instructorId: string;

  @ApiProperty({ example: 'Maria Souza', required: false })
  instructorName?: string;

  @ApiProperty({ example: 'uuid' })
  syllabusId: string;

  @ApiProperty({ example: 'Fundamentos de Programação Web', required: false })
  syllabusName?: string;

  @ApiProperty({ example: 'Desenvolvimento Web', required: false })
  courseName?: string;

  @ApiProperty({ example: 'Tecnologia', required: false })
  courseTagName?: string;

  @ApiProperty({ example: '2026-02-13T10:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-02-13T10:00:00Z' })
  updatedAt: Date;

  static fromResult(result: ClassListData): ClassListItemDto {
    const dto = new ClassListItemDto();
    const domain = result.class;
    dto.id = domain.id!;
    dto.code = domain.code;
    dto.startDate = domain.startDate;
    dto.endDate = domain.endDate;
    dto.startTime = domain.startTime;
    dto.endTime = domain.endTime;
    dto.daysOfWeek = domain.daysOfWeek;
    dto.room = domain.room;
    dto.capacity = domain.capacity;
    dto.status = domain.status;
    dto.instructorId = domain.instructorId;
    dto.instructorName = result.instructorName;
    dto.syllabusId = domain.syllabusId;
    dto.syllabusName = result.syllabusName;
    dto.courseName = result.courseName;
    dto.courseTagName = result.courseTagName;
    dto.createdAt = domain.createdAt!;
    dto.updatedAt = domain.updatedAt!;
    return dto;
  }
}

@ApiExtraModels(ClassListItemDto)
export class ListClassesResponseDto {
  @ApiProperty({ type: () => ClassListItemDto, isArray: true })
  data: ClassListItemDto[];

  @ApiProperty({ example: 0, type: Number })
  page: number;

  @ApiProperty({ example: 10, type: Number })
  pageSize: number;

  @ApiProperty({ example: 25, type: Number })
  total: number;

  @ApiProperty({ example: 3, type: Number })
  totalPages: number;

  static create(
    data: ClassListItemDto[],
    page: number,
    pageSize: number,
    total: number,
  ): ListClassesResponseDto {
    const dto = new ListClassesResponseDto();
    dto.data = data;
    dto.page = Number(page);
    dto.pageSize = Number(pageSize);
    dto.total = Number(total);
    dto.totalPages = Math.ceil(Number(total) / Number(pageSize));
    return dto;
  }
}
