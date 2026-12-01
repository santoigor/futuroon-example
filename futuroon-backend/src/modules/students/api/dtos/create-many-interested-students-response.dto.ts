import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { StudentResponseDto } from './student-response.dto';
import { Student } from '../../core/domain/student.entity';

class CreateManyErrorDto {
  @ApiProperty({ example: 0, description: 'Índice do aluno na lista original' })
  index: number;

  @ApiProperty({ example: 'João da Silva', description: 'Nome do aluno' })
  name: string;

  @ApiProperty({
    example: "Course with name 'Invalid' not found",
    description: 'Mensagem de erro',
  })
  error: string;
}

@ApiExtraModels(StudentResponseDto, CreateManyErrorDto)
export class CreateManyInterestedStudentsResponseDto {
  @ApiProperty({
    type: () => StudentResponseDto,
    isArray: true,
    description: 'Lista de alunos criados com sucesso',
  })
  created: StudentResponseDto[];

  @ApiProperty({
    type: () => CreateManyErrorDto,
    isArray: true,
    description: 'Lista de erros ocorridos durante a criação',
  })
  errors: CreateManyErrorDto[];

  static fromResult(result: {
    created: Student[];
    errors: Array<{ index: number; name: string; error: string }>;
  }): CreateManyInterestedStudentsResponseDto {
    const dto = new CreateManyInterestedStudentsResponseDto();
    dto.created = result.created.map((s) => StudentResponseDto.fromEntity(s));
    dto.errors = result.errors;
    return dto;
  }
}
