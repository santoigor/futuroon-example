import { ApiProperty } from '@nestjs/swagger';
import { SexualOrientation } from '../../core/domain/sexual-orientation.entity';

export class SexualOrientationResponseDto {
  @ApiProperty({ example: 1, description: 'ID da orientação sexual' })
  id: number;

  @ApiProperty({
    example: 'Heterossexual',
    description: 'Nome da orientação sexual',
  })
  name: string;

  constructor(entity: SexualOrientation) {
    this.id = entity.id;
    this.name = entity.name;
  }
}
