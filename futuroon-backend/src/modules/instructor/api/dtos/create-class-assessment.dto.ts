import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateClassAssessmentDto {
  @ApiProperty({ example: 'Prova 1' })
  @IsString({ message: 'title deve ser uma string.' })
  @IsNotEmpty({ message: 'title é obrigatório.' })
  title: string;

  @ApiProperty({ example: 'PROVA' })
  @IsString({ message: 'type deve ser uma string.' })
  @IsNotEmpty({ message: 'type é obrigatório.' })
  type: string;

  @ApiProperty({ example: '2026-02-28' })
  @IsDateString({}, { message: 'date deve ser uma data ISO8601.' })
  date: string;

  @ApiProperty({ example: 30 })
  @Type(() => Number)
  @IsNumber({}, { message: 'weight deve ser um número.' })
  @Min(0, { message: 'weight deve ser no mínimo 0.' })
  @Max(100, { message: 'weight deve ser no máximo 100.' })
  weight: number;

  @ApiProperty({ required: false, example: 'Avaliação da unidade 1' })
  @IsString({ message: 'description deve ser uma string.' })
  @IsOptional()
  description?: string;
}

export class ClassAssessmentResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'uuid' })
  classId: string;

  @ApiProperty({ example: 'Prova 1' })
  title: string;

  @ApiProperty({ example: 'PROVA' })
  type: string;

  @ApiProperty({ example: '2026-02-28T00:00:00.000Z' })
  date: Date;

  @ApiProperty({ example: 30 })
  weight: number;

  @ApiProperty({ required: false, example: 'Avaliação da unidade 1' })
  description?: string;

  @ApiProperty({ example: '2026-02-28T10:00:00.000Z' })
  createdAt: Date;
}
