import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';
import { ClassStatus } from '../../core/domain/enums/class-status.enum';
import type { ClassSortOrder } from '../../core/ports/class-repository.port';

export class ListClassesQueryDto {
  @ApiProperty({ example: 0, required: false, type: Number })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return 0;
    return Number(value);
  })
  @IsNumber({}, { message: 'page deve ser um numero' })
  @Min(0, { message: 'page nao pode ser menor que 0' })
  @IsOptional()
  page?: number;

  @ApiProperty({ example: 10, required: false, type: Number })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return 10;
    return Number(value);
  })
  @IsNumber({}, { message: 'pageSize deve ser um numero' })
  @Min(1, { message: 'pageSize deve ser no minimo 1' })
  @IsOptional()
  pageSize?: number;

  @ApiProperty({ enum: ClassStatus, required: false })
  @IsEnum(ClassStatus, { message: 'status invalido' })
  @IsOptional()
  status?: ClassStatus;

  @ApiProperty({ example: 1, required: false, type: Number })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    return Number(value);
  })
  @IsNumber({}, { message: 'courseId deve ser um numero' })
  @IsOptional()
  courseId?: number;

  @ApiProperty({ example: '2026-03-10', required: false })
  @IsDateString({}, { message: 'date deve ser uma data ISO8601.' })
  @IsOptional()
  date?: string;

  @ApiProperty({
    enum: ['asc', 'desc'],
    required: false,
    example: 'desc',
    description: 'Ordenação por data de início da turma',
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return 'desc';
    return String(value).toLowerCase();
  })
  @IsEnum(['asc', 'desc'], { message: 'sortOrder deve ser asc ou desc' })
  @IsOptional()
  sortOrder?: ClassSortOrder;
}
