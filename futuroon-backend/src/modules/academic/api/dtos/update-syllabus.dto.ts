import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { LessonType } from '../../core/domain/enums/lesson-type.enum';

class UpdateSyllabusLessonDto {
  @ApiProperty({ example: 'Intro ao HTML' })
  @IsString({ message: 'O campo title deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo title e obrigatorio.' })
  @MaxLength(255, {
    message: 'O campo title nao pode ter mais que 255 caracteres.',
  })
  title: string;

  @ApiProperty({ example: 'Conceitos basicos de HTML', required: false })
  @IsString({ message: 'O campo description deve ser uma string.' })
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 2, description: 'Carga horaria em horas' })
  @IsInt({ message: 'O campo duration deve ser um numero inteiro.' })
  @Min(1, { message: 'O campo duration deve ser no minimo 1.' })
  duration: number;

  @ApiProperty({ example: 1, description: 'Ordem da aula' })
  @IsInt({ message: 'O campo order deve ser um numero inteiro.' })
  @Min(1, { message: 'O campo order deve ser no minimo 1.' })
  order: number;

  @ApiProperty({
    enum: LessonType,
    example: LessonType.TEORICA,
  })
  @IsEnum(LessonType, { message: 'type invalido' })
  type: LessonType;
}

export class UpdateSyllabusDto {
  @ApiProperty({ example: 'Desenvolvimento Web - Noite', required: false })
  @IsString({ message: 'O campo title deve ser uma string.' })
  @MaxLength(255, {
    message: 'O campo title nao pode ter mais que 255 caracteres.',
  })
  @IsOptional()
  title?: string;

  @ApiProperty({ example: 'Ementa atualizada', required: false })
  @IsString({ message: 'O campo description deve ser uma string.' })
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 120, required: false })
  @IsInt({ message: 'O campo totalHours deve ser um numero inteiro.' })
  @Min(1, { message: 'O campo totalHours deve ser no minimo 1.' })
  @IsOptional()
  totalHours?: number;

  @ApiProperty({ example: ['Aprender HTML', 'Aprender CSS'], required: false })
  @IsArray({ message: 'O campo objectives deve ser um array.' })
  @IsString({ each: true, message: 'Cada objetivo deve ser uma string.' })
  @IsOptional()
  objectives?: string[];

  @ApiProperty({ example: 1, type: Number, required: false })
  @Type(() => Number)
  @IsInt({ message: 'O campo courseId deve ser um numero inteiro.' })
  @Min(1, { message: 'O campo courseId deve ser no minimo 1.' })
  @IsOptional()
  courseId?: number;

  @ApiProperty({
    required: false,
    type: () => UpdateSyllabusLessonDto,
    isArray: true,
  })
  @IsArray({ message: 'O campo lessons deve ser um array.' })
  @ValidateNested({ each: true })
  @Type(() => UpdateSyllabusLessonDto)
  @IsOptional()
  lessons?: UpdateSyllabusLessonDto[];
}
