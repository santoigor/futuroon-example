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
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ClassStatus } from '../../core/domain/enums/class-status.enum';

export class UpdateClassDto {
  @ApiProperty({ example: 'WEB-2025-01', required: false })
  @IsString({ message: 'O campo code deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo code nao pode ser vazio.' })
  @MaxLength(255, {
    message: 'O campo code nao pode ter mais que 255 caracteres.',
  })
  @IsOptional()
  code?: string;

  @ApiProperty({
    example: '2026-03-01',
    description: 'Data de inicio',
    required: false,
  })
  @IsDateString({}, { message: 'startDate deve ser uma data ISO8601.' })
  @IsOptional()
  startDate?: string;

  @ApiProperty({
    example: '2026-06-30',
    description: 'Data de termino',
    required: false,
  })
  @IsDateString({}, { message: 'endDate deve ser uma data ISO8601.' })
  @IsOptional()
  endDate?: string;

  @ApiProperty({ example: '19:00', required: false })
  @IsString({ message: 'startTime deve ser uma string.' })
  @Matches(/^\d{2}:\d{2}$/i, { message: 'startTime deve ser HH:mm.' })
  @IsOptional()
  startTime?: string;

  @ApiProperty({ example: '22:00', required: false })
  @IsString({ message: 'endTime deve ser uma string.' })
  @Matches(/^\d{2}:\d{2}$/i, { message: 'endTime deve ser HH:mm.' })
  @IsOptional()
  endTime?: string;

  @ApiProperty({ example: [1, 3, 5], type: [Number], required: false })
  @IsArray({ message: 'daysOfWeek deve ser um array.' })
  @IsInt({ each: true, message: 'daysOfWeek deve conter inteiros.' })
  @Min(0, { each: true, message: 'daysOfWeek minimo e 0.' })
  @Max(6, { each: true, message: 'daysOfWeek maximo e 6.' })
  @IsOptional()
  daysOfWeek?: number[];

  @ApiProperty({ example: 'Sala 101', required: false })
  @IsString({ message: 'room deve ser uma string.' })
  @IsOptional()
  room?: string;

  @ApiProperty({ example: 30, required: false })
  @Type(() => Number)
  @IsInt({ message: 'capacity deve ser um numero inteiro.' })
  @Min(1, { message: 'capacity deve ser no minimo 1.' })
  @IsOptional()
  capacity?: number;

  @ApiProperty({
    enum: ClassStatus,
    example: ClassStatus.PLANEJADA,
    required: false,
  })
  @IsEnum(ClassStatus, { message: 'status invalido' })
  @IsOptional()
  status?: ClassStatus;

  @ApiProperty({ example: 'uuid', required: false })
  @IsString({ message: 'instructorId deve ser uma string.' })
  @IsNotEmpty({ message: 'instructorId nao pode ser vazio.' })
  @IsOptional()
  instructorId?: string;

  @ApiProperty({ example: 'uuid', required: false })
  @IsString({ message: 'syllabusId deve ser uma string.' })
  @IsNotEmpty({ message: 'syllabusId nao pode ser vazio.' })
  @IsOptional()
  syllabusId?: string;
}
