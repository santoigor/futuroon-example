import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { AttendanceStatus } from '../../core/domain/enums/attendance-status.enum';

class CreateAttendanceDto {
  @ApiProperty({ example: 'uuid' })
  @IsString({ message: 'enrollmentId deve ser uma string.' })
  @IsNotEmpty({ message: 'enrollmentId é obrigatório.' })
  enrollmentId: string;

  @ApiProperty({ enum: AttendanceStatus, example: AttendanceStatus.PRESENTE })
  @IsEnum(AttendanceStatus, { message: 'status de presença inválido.' })
  status: AttendanceStatus;

  @ApiProperty({ required: false, example: 'Atestado médico' })
  @IsString({ message: 'justification deve ser uma string.' })
  @IsOptional()
  justification?: string;
}

export class CreateClassJournalDto {
  @ApiProperty({ example: 'uuid' })
  @IsString({ message: 'lessonId deve ser uma string.' })
  @IsNotEmpty({ message: 'lessonId é obrigatório.' })
  lessonId: string;

  @ApiProperty({ example: '2026-02-28' })
  @IsDateString({}, { message: 'date deve ser uma data ISO8601.' })
  date: string;

  @ApiProperty({ example: 'TEORICA' })
  @IsString({ message: 'type deve ser uma string.' })
  @IsNotEmpty({ message: 'type é obrigatório.' })
  type: string;

  @ApiProperty({ example: 'Conteúdo detalhado' })
  @IsString({ message: 'content deve ser uma string.' })
  @IsNotEmpty({ message: 'content é obrigatório.' })
  content: string;

  @ApiProperty({ example: 'Resumo da aula' })
  @IsString({ message: 'summary deve ser uma string.' })
  @IsNotEmpty({ message: 'summary é obrigatório.' })
  summary: string;

  @ApiProperty({ required: false, example: 'Observações opcionais' })
  @IsString({ message: 'observations deve ser uma string.' })
  @IsOptional()
  observations?: string;

  @ApiProperty({ type: [CreateAttendanceDto] })
  @IsArray({ message: 'attendances deve ser um array.' })
  @ArrayMinSize(1, { message: 'attendances deve conter ao menos 1 item.' })
  @ValidateNested({ each: true })
  @Type(() => CreateAttendanceDto)
  attendances: CreateAttendanceDto[];
}

export class ClassJournalResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'uuid' })
  classId: string;

  @ApiProperty({ example: 'uuid' })
  lessonId: string;

  @ApiProperty({ example: 'uuid' })
  instructorId: string;

  @ApiProperty({ example: '2026-02-28T00:00:00.000Z' })
  date: Date;

  @ApiProperty({ example: 'TEORICA' })
  type: string;

  @ApiProperty({ example: 'Conteúdo detalhado' })
  content: string;

  @ApiProperty({ example: 'Resumo da aula' })
  summary: string;

  @ApiProperty({ required: false, example: 'Observações opcionais' })
  observations?: string;

  @ApiProperty({ example: 20 })
  attendancesCount: number;

  @ApiProperty({ example: '2026-02-28T00:10:00.000Z' })
  createdAt: Date;
}
