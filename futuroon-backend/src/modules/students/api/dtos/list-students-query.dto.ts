import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsEnum, IsNumber, IsString, Min } from 'class-validator';

export enum StudentStatusFilter {
  ALL = 'ALL',
  INTERESSADO = 'INTERESSADO',
  MATRICULADO = 'MATRICULADO',
  FORMADO = 'FORMADO',
  NAO_MATRICULADO = 'NAO_MATRICULADO',
  EVADIDO = 'EVADIDO',
}

enum StudentOrderBy {
  NAME = 'name',
  STATUS = 'status',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
}

export class ListStudentsQueryDto {
  @ApiProperty({
    description: 'Página (começando em 0)',
    example: 0,
    required: false,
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

  @ApiProperty({
    description: 'Quantidade de registros por página',
    example: 10,
    required: false,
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

  @ApiProperty({
    description: 'Busca por nome ou CPF do aluno',
    example: 'maria',
    required: false,
  })
  @IsString({ message: 'search deve ser uma string' })
  @IsOptional()
  search?: string;

  @ApiProperty({
    description: 'Status do aluno para filtro',
    enum: StudentStatusFilter,
    required: false,
    example: StudentStatusFilter.ALL,
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (value === StudentStatusFilter.ALL) return undefined;
    const normalized = typeof value === 'string' ? value : String(value);
    return normalized as StudentStatusFilter;
  })
  @IsEnum(StudentStatusFilter, { message: 'status inválido' })
  @IsOptional()
  status?: StudentStatusFilter;

  @ApiProperty({
    description: 'Campo para ordenação (padrão: createdAt)',
    enum: StudentOrderBy,
    required: false,
    example: StudentOrderBy.CREATED_AT,
  })
  @IsEnum(StudentOrderBy, { message: 'orderBy inválido' })
  @IsOptional()
  orderBy?: StudentOrderBy;

  @ApiProperty({
    description: 'Direção da ordenação (asc ou desc)',
    enum: ['asc', 'desc'],
    required: false,
    example: 'desc',
  })
  @IsOptional()
  order?: 'asc' | 'desc';
}
