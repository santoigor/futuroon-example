import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  IsEnum,
} from 'class-validator';
import { LessonType } from '../../core/domain/enums/lesson-type.enum';

export class UpdateLessonDto {
  @ApiProperty({ example: 'Intro ao HTML', required: false })
  @IsString({ message: 'O campo title deve ser uma string.' })
  @MaxLength(255, {
    message: 'O campo title nao pode ter mais que 255 caracteres.',
  })
  @IsOptional()
  title?: string;

  @ApiProperty({ example: 'Conceitos basicos de HTML', required: false })
  @IsString({ message: 'O campo description deve ser uma string.' })
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 2, required: false })
  @IsInt({ message: 'O campo duration deve ser um numero inteiro.' })
  @Min(1, { message: 'O campo duration deve ser no minimo 1.' })
  @IsOptional()
  duration?: number;

  @ApiProperty({ example: 1, required: false })
  @IsInt({ message: 'O campo order deve ser um numero inteiro.' })
  @Min(1, { message: 'O campo order deve ser no minimo 1.' })
  @IsOptional()
  order?: number;

  @ApiProperty({
    enum: LessonType,
    example: LessonType.TEORICA,
    required: false,
  })
  @IsEnum(LessonType, { message: 'type invalido' })
  @IsOptional()
  type?: LessonType;
}
