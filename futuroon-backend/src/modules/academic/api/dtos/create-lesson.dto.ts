import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  IsEnum,
} from 'class-validator';
import { LessonType } from '../../core/domain/enums/lesson-type.enum';

export class CreateLessonDto {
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

  @ApiProperty({ enum: LessonType, example: LessonType.TEORICA })
  @IsEnum(LessonType, { message: 'type invalido' })
  type: LessonType;
}
