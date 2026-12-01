import { ApiProperty } from '@nestjs/swagger';
import { EthnicRacial } from '../../core/domain/ethnic-racial.entity';

export class EthnicRacialResponseDto {
  @ApiProperty({ example: 1, description: 'ID da identificação étnico-racial' })
  id: number;

  @ApiProperty({ example: 'Parda', description: 'Nome da identificação' })
  name: string;

  @ApiProperty({
    example: 'Mestiça',
    description: 'Descrição detalhada da etnia (opcional)',
    nullable: true,
    required: false,
  })
  ethnicity?: string | null;

  constructor(entity: EthnicRacial) {
    this.id = entity.id;
    this.name = entity.name;
    this.ethnicity = entity.ethnicity;
  }
}
