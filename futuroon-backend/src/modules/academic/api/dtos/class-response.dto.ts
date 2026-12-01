import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { Class } from '../../core/domain/class.entity';
import { ClassDashboardResult } from '../../core/application/get-class-dashboard.service';

export class ClassResponseDto {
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

  @ApiProperty({ example: 'uuid' })
  syllabusId: string;

  @ApiProperty({ example: '2026-02-13T10:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-02-13T10:00:00Z' })
  updatedAt: Date;

  static fromDomain(domain: Class): ClassResponseDto {
    const dto = new ClassResponseDto();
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
    dto.syllabusId = domain.syllabusId;
    dto.createdAt = domain.createdAt!;
    dto.updatedAt = domain.updatedAt!;
    return dto;
  }
}

class ClassDashboardClassResponseDto extends ClassResponseDto {
  @ApiProperty({ example: 'Maria Souza', required: false })
  instructorName?: string;

  @ApiProperty({ example: 'Fundamentos de Programação Web', required: false })
  syllabusName?: string;
}

export class ClassInstructorResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Maria Souza' })
  name: string;

  @ApiProperty({ example: 'maria@exemplo.com' })
  email: string;

  @ApiProperty({ example: true })
  isActive: boolean;
}

@ApiExtraModels(
  ClassResponseDto,
  ClassDashboardClassResponseDto,
  ClassInstructorResponseDto,
)
export class ClassDashboardResponseDto {
  @ApiProperty({ type: () => ClassDashboardClassResponseDto })
  class: ClassDashboardClassResponseDto;

  @ApiProperty({ example: 25 })
  progress: number;

  @ApiProperty({ type: () => ClassInstructorResponseDto, required: false })
  instructor?: ClassInstructorResponseDto;

  static fromResult(result: ClassDashboardResult): ClassDashboardResponseDto {
    const dto = new ClassDashboardResponseDto();
    dto.class = {
      ...ClassResponseDto.fromDomain(result.class),
      instructorName: result.instructorName,
      syllabusName: result.syllabusName,
    };
    dto.progress = result.progress;
    dto.instructor = result.instructor
      ? {
          id: result.instructor.id,
          name: result.instructor.name,
          email: result.instructor.email,
          isActive: result.instructor.isActive,
        }
      : undefined;
    return dto;
  }
}
