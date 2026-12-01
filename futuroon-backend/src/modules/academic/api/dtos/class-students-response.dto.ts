import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { ListClassStudentsResult } from '../../core/ports/enrollment-repository.port';

class ClassStudentItemDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Joao da Silva', required: false })
  name?: string;

  @ApiProperty({ example: 'Joao da Silva', required: false })
  socialName?: string;

  @ApiProperty({ example: 'joao@email.com', required: false })
  email?: string;

  @ApiProperty({ example: '(11) 99999-9999', required: false })
  phone?: string;

  @ApiProperty({ example: 'MATRICULADO', required: false })
  status?: string;

  static fromResult(
    item: ListClassStudentsResult['students'][number],
  ): ClassStudentItemDto {
    const dto = new ClassStudentItemDto();
    dto.id = item.id;
    dto.name = item.name;
    dto.socialName = item.socialName;
    dto.email = item.email;
    dto.phone = item.phone;
    dto.status = item.status;
    return dto;
  }
}

@ApiExtraModels(ClassStudentItemDto)
export class ClassStudentsResponseDto {
  @ApiProperty({ type: () => ClassStudentItemDto, isArray: true })
  students: ClassStudentItemDto[];

  static fromResult(result: ListClassStudentsResult): ClassStudentsResponseDto {
    const dto = new ClassStudentsResponseDto();
    dto.students = result.students.map((student) =>
      ClassStudentItemDto.fromResult(student),
    );
    return dto;
  }
}
