import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, ValidateNested } from 'class-validator';
import { CreateInterestedStudentDto } from './create-interested-student.dto';

@ApiExtraModels(CreateInterestedStudentDto)
export class CreateManyInterestedStudentsDto {
  @ApiProperty({
    type: () => CreateInterestedStudentDto,
    isArray: true,
    description: 'Lista de alunos interessados a serem criados',
    example: [
      {
        name: 'João da Silva',
        email: 'joao@exemplo.com',
        phone: '(11) 98765-4321',
        age: 18,
        courseName: 'Engenharia de Software',
      },
      {
        name: 'Maria Santos',
        email: 'maria@exemplo.com',
        phone: '(11) 91234-5678',
        age: 20,
        courseName: 'Engenharia de Software',
      },
    ],
  })
  @IsArray({ message: 'Students deve ser um array.' })
  @ArrayMinSize(1, { message: 'Deve haver pelo menos 1 aluno na lista.' })
  @ValidateNested({ each: true })
  @Type(() => CreateInterestedStudentDto)
  students: CreateInterestedStudentDto[];
}
