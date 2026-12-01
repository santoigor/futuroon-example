import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../core/domain/user.entity';

export class InstructorLookupResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Joao da Silva' })
  name: string;

  @ApiProperty({ example: 'joao@exemplo.com', required: false })
  email?: string;

  static fromDomain(domain: User): InstructorLookupResponseDto {
    const dto = new InstructorLookupResponseDto();
    dto.id = domain.id!;
    dto.name = domain.name ?? '';
    dto.email = domain.email ?? undefined;
    return dto;
  }
}
