import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsOptional,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCourseDto {
  @ApiProperty({ example: 'Introdução ao TypeScript' })
  @IsString({ message: 'O campo name deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo name é obrigatório.' })
  @MaxLength(255, {
    message: 'O campo name não pode ter mais que 255 caracteres.',
  })
  name: string;

  @ApiProperty({ required: false, example: [1], type: [Number] })
  @IsOptional()
  @IsArray({ message: 'tagIds deve ser um array de ids.' })
  @Type(() => Number)
  tagIds?: number[];
}
