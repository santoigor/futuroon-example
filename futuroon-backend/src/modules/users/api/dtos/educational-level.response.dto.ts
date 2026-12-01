import { ApiProperty } from '@nestjs/swagger';
import { EducationalLevel } from '../../core/domain/educational-level.entity';

export class EducationalLevelResponseDto {
  @ApiProperty({ example: 1, description: 'ID do nível educacional' })
  id: number;

  @ApiProperty({ example: 'Médio Completo', description: 'Nível educacional' })
  level: string;

  constructor(entity: EducationalLevel) {
    this.id = entity.id!;
    this.level = entity.level;
  }
}
