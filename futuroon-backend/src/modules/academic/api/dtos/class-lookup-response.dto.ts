import { ApiProperty } from '@nestjs/swagger';
import { ClassLookup } from '../../core/domain/class.entity';

export class ClassLookupResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'WEB-2026-01' })
  code: string;

  static fromDomain(domain: ClassLookup): ClassLookupResponseDto {
    const dto = new ClassLookupResponseDto();
    dto.id = domain.id;
    dto.code = domain.code;

    return dto;
  }
}
