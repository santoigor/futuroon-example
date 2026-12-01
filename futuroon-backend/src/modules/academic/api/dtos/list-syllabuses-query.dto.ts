import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class ListSyllabusesQueryDto {
  @ApiProperty({
    description: 'Pagina (comecando em 0)',
    example: 0,
    required: false,
    type: Number,
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return 0;
    return Number(value);
  })
  @IsNumber({}, { message: 'page deve ser um numero' })
  @Min(0, { message: 'page nao pode ser menor que 0' })
  @IsOptional()
  page?: number;

  @ApiProperty({
    description: 'Quantidade de registros por pagina',
    example: 10,
    required: false,
    type: Number,
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return 10;
    return Number(value);
  })
  @IsNumber({}, { message: 'pageSize deve ser um numero' })
  @Min(1, { message: 'pageSize deve ser no minimo 1' })
  @IsOptional()
  pageSize?: number;

  @ApiProperty({
    description: 'Filtro por titulo',
    example: 'Desenvolvimento Web',
    required: false,
  })
  @IsString({ message: 'title deve ser uma string' })
  @IsOptional()
  title?: string;

  @ApiProperty({
    description: 'Filtro por módulo',
    example: 1,
    required: false,
    type: Number,
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    return Number(value);
  })
  @IsNumber({}, { message: 'courseId deve ser um numero' })
  @IsOptional()
  courseId?: number;

  @ApiProperty({
    description: 'Direcao da ordenacao por data de criacao',
    enum: ['asc', 'desc'],
    required: false,
    example: 'desc',
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return 'desc';
    return String(value).toLowerCase();
  })
  @IsEnum(['asc', 'desc'], { message: 'sortOrder deve ser asc ou desc' })
  @IsOptional()
  sortOrder?: 'asc' | 'desc';
}
