import { ApiProperty } from '@nestjs/swagger';
import { Course } from '../../core/domain/course.entity';

export class CourseLookupResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Desenvolvimento Web' })
  name: string;

  static fromDomain(domain: Course): CourseLookupResponseDto {
    const dto = new CourseLookupResponseDto();
    dto.id = Number(domain.id);
    dto.name = domain.name;
    return dto;
  }
}
