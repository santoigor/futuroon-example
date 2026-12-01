import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Max,
  Min,
  Matches,
} from 'class-validator';
import { ClassStatus } from '../../core/domain/enums/class-status.enum';

export class CreateClassDto {
  @ApiProperty({ example: 'WEB-2025-01' })
  @IsString({ message: 'O campo code deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo code e obrigatorio.' })
  @MaxLength(255, {
    message: 'O campo code nao pode ter mais que 255 caracteres.',
  })
  code: string;

  @ApiProperty({ example: '2026-03-01', description: 'Data de inicio' })
  @IsDateString({}, { message: 'startDate deve ser uma data ISO8601.' })
  startDate: string;

  @ApiProperty({ example: '2026-06-30', description: 'Data de termino' })
  @IsDateString({}, { message: 'endDate deve ser uma data ISO8601.' })
  endDate: string;

  @ApiProperty({ example: '19:00' })
  @IsString({ message: 'startTime deve ser uma string.' })
  @Matches(/^\d{2}:\d{2}$/i, { message: 'startTime deve ser HH:mm.' })
  startTime: string;

  @ApiProperty({ example: '22:00' })
  @IsString({ message: 'endTime deve ser uma string.' })
  @Matches(/^\d{2}:\d{2}$/i, { message: 'endTime deve ser HH:mm.' })
  endTime: string;

  @ApiProperty({ example: [1, 3, 5], type: [Number] })
  @IsArray({ message: 'daysOfWeek deve ser um array.' })
  @IsInt({ each: true, message: 'daysOfWeek deve conter inteiros.' })
  @Min(0, { each: true, message: 'daysOfWeek minimo e 0.' })
  @Max(6, { each: true, message: 'daysOfWeek maximo e 6.' })
  daysOfWeek: number[];

  @ApiProperty({ example: 'Sala 101', required: false })
  @IsString({ message: 'room deve ser uma string.' })
  @IsOptional()
  room?: string;

  @ApiProperty({ example: 30 })
  @Type(() => Number)
  @IsInt({ message: 'capacity deve ser um numero inteiro.' })
  @Min(1, { message: 'capacity deve ser no minimo 1.' })
  capacity: number;

  @ApiProperty({ enum: ClassStatus, example: ClassStatus.PLANEJADA })
  @IsEnum(ClassStatus, { message: 'status invalido' })
  @IsOptional()
  status?: ClassStatus;

  @ApiProperty({ example: 'uuid' })
  @IsString({ message: 'instructorId deve ser uma string.' })
  @IsNotEmpty({ message: 'instructorId e obrigatorio.' })
  instructorId: string;

  @ApiProperty({ example: 'uuid' })
  @IsString({ message: 'syllabusId deve ser uma string.' })
  @IsNotEmpty({ message: 'syllabusId e obrigatorio.' })
  syllabusId: string;
}
