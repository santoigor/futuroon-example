import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
  Min,
  IsEnum,
} from 'class-validator';
import { AssessmentType } from '../../core/domain/enums/assessment-type.enum';

export class CreateAssessmentDto {
  @ApiProperty({ example: 'Avaliacao Front-end' })
  @IsString({ message: 'O campo title deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo title e obrigatorio.' })
  @MaxLength(255, {
    message: 'O campo title nao pode ter mais que 255 caracteres.',
  })
  title: string;

  @ApiProperty({ example: 20, description: 'Peso da nota' })
  @IsInt({ message: 'O campo weight deve ser um numero inteiro.' })
  @Min(1, { message: 'O campo weight deve ser no minimo 1.' })
  weight: number;

  @ApiProperty({ enum: AssessmentType, example: AssessmentType.PROVA })
  @IsEnum(AssessmentType, { message: 'type invalido' })
  type: AssessmentType;
}
