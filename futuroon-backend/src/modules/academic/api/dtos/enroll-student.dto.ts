import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class EnrollStudentInClassDto {
  @ApiProperty({ example: 'uuid' })
  @IsString({ message: 'studentId deve ser uma string.' })
  @IsNotEmpty({ message: 'studentId e obrigatorio.' })
  studentId: string;
}
