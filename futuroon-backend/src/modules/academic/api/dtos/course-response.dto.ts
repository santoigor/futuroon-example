import {
  Course,
  CourseTag,
} from '@/modules/academic/core/domain/course.entity';
import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';

export class CourseTagResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Frontend' })
  name: string;

  static fromDomain(domain: CourseTag): CourseTagResponseDto {
    const dto = new CourseTagResponseDto();
    dto.id = Number(domain.id);
    dto.name = domain.name;
    return dto;
  }
}

@ApiExtraModels(CourseTagResponseDto)
export class CourseResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Módulo de Desenvolvimento Web' })
  name: string;

  @ApiProperty({
    type: () => CourseTagResponseDto,
    isArray: true,
    example: [{ id: 1, name: 'Frontend' }],
  })
  tags: CourseTagResponseDto[];

  static fromDomain(domain: Course): CourseResponseDto {
    const dto = new CourseResponseDto();
    dto.id = Number(domain.id);
    dto.name = domain.name;
    dto.tags = (domain.tags || []).map((t: CourseTag) =>
      CourseTagResponseDto.fromDomain(t),
    );
    return dto;
  }
}
