import { ApiProperty } from '@nestjs/swagger';
import { SyllabusLookup } from '../../core/ports/syllabus-repository.port';

export class SyllabusLookupResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Desenvolvimento Web - Noite' })
  title: string;

  @ApiProperty({
    example: { id: 11, name: 'Engenharia de Software' },
    type: Object,
  })
  course: {
    id: number;
    name: string;
  };

  constructor() {
    this.id = '';
    this.title = '';
    this.course = {
      id: 0,
      name: '',
    };
  }

  static fromDomain(domain: SyllabusLookup): SyllabusLookupResponseDto {
    const dto = new SyllabusLookupResponseDto();
    dto.id = domain.id;
    dto.title = domain.title;
    dto.course = domain.course;
    return dto;
  }
}
