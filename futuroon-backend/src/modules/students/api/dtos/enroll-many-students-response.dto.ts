import { ApiProperty } from '@nestjs/swagger';
import { StudentResponseDto } from './student-response.dto';
import { Student } from '../../core/domain/student.entity';

export class EnrollManyStudentsResponseDto {
  @ApiProperty({
    type: () => StudentResponseDto,
    isArray: true,
    description: 'Lista de alunos matriculados com sucesso',
  })
  created: StudentResponseDto[];

  static fromResult(result: {
    created: Student[];
  }): EnrollManyStudentsResponseDto {
    const dto = new EnrollManyStudentsResponseDto();
    dto.created = result.created.map((s) => StudentResponseDto.fromEntity(s));
    return dto;
  }
}
