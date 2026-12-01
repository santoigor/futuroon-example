import { ApiProperty } from '@nestjs/swagger';
import { GenderIdentity } from '../../core/domain/gender-identity.entity';

export class GenderIdentityResponseDto {
  @ApiProperty({ example: 1, description: 'ID da identidade de gênero' })
  id: number;

  @ApiProperty({
    example: 'Mulher Cisgênero',
    description: 'Nome da identidade de gênero',
  })
  name: string;

  constructor(entity: GenderIdentity) {
    this.id = entity.id;
    this.name = entity.name;
  }
}
