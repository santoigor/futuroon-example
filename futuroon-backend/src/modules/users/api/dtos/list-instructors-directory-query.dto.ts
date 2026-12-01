import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBooleanString,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class ListInstructorsDirectoryQueryDto {
  @ApiPropertyOptional({
    description: 'Página (começando em 0)',
    example: 0,
    type: Number,
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return 0;
    return Number(value);
  })
  @IsNumber({}, { message: 'page deve ser um número' })
  @Min(0, { message: 'page não pode ser menor que 0' })
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({
    description: 'Quantidade de registros por página',
    example: 10,
    type: Number,
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return 10;
    return Number(value);
  })
  @IsNumber({}, { message: 'pageSize deve ser um número' })
  @Min(1, { message: 'pageSize deve ser no mínimo 1' })
  @IsOptional()
  pageSize?: number;

  @ApiPropertyOptional({
    description: 'Busca por nome, e-mail ou telefone',
    example: 'maria',
  })
  @IsString({ message: 'search deve ser uma string.' })
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    description: 'Status ativo/inativo do instrutor',
    example: 'true',
  })
  @IsBooleanString({ message: 'status deve ser true ou false.' })
  @IsOptional()
  status?: string;
}
