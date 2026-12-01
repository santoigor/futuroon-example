import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateCourseTagDto {
  @ApiProperty({ example: 'Frontend' })
  @IsString({ message: 'O campo name deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo name é obrigatório.' })
  @MaxLength(255, {
    message: 'O campo name não pode ter mais que 255 caracteres.',
  })
  name: string;
}
