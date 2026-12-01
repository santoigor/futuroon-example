import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

export class DeleteClassQueryDto {
  @ApiPropertyOptional({
    example: true,
    description: 'Confirma a exclusão dos registros acadêmicos vinculados',
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean({ message: 'confirm invalido' })
  confirm?: boolean;
}
