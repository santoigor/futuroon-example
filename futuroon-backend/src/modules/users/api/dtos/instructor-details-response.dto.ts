import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import {
  InstructorDetailsClass,
  InstructorDetailsResult,
} from '../../core/ports/user-repository.port';

export class InstructorDetailsClassDto {
  @ApiProperty({ example: 'uuid-1234-5678' })
  id: string;

  @ApiProperty({ example: 'TURMA-2026-01' })
  code: string;

  @ApiProperty({ example: 'EM_ANDAMENTO' })
  status: string;

  @ApiProperty({ example: '2026-03-10T00:00:00.000Z' })
  startDate: Date;

  @ApiProperty({ example: '2026-06-10T00:00:00.000Z' })
  endDate: Date;

  @ApiProperty({ example: 'Lógica de Programação' })
  syllabusTitle: string;

  static fromResult(
    schoolClass: InstructorDetailsClass,
  ): InstructorDetailsClassDto {
    return {
      id: schoolClass.id,
      code: schoolClass.code,
      status: schoolClass.status,
      startDate: schoolClass.startDate,
      endDate: schoolClass.endDate,
      syllabusTitle: schoolClass.syllabusTitle,
    };
  }
}

@ApiExtraModels(InstructorDetailsClassDto)
export class InstructorDetailsResponseDto {
  @ApiProperty({ example: 'uuid-1234-5678' })
  id: string;

  @ApiProperty({ example: 'João Silva' })
  name: string;

  @ApiProperty({ example: 'João da Silva', nullable: true })
  socialName: string | null;

  @ApiProperty({ example: 'joao@email.com' })
  email: string;

  @ApiProperty({ example: '11999998888', nullable: true })
  phone: string | null;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-03-10T12:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '12345678900', nullable: true })
  cpf: string | null;

  @ApiProperty({ example: '1990-05-20T00:00:00.000Z', nullable: true })
  birthDate: Date | null;

  @ApiProperty({
    description: 'Turmas que o instrutor ministra',
    type: () => InstructorDetailsClassDto,
    isArray: true,
  })
  classes: InstructorDetailsClassDto[];

  static fromResult(
    instructor: InstructorDetailsResult,
  ): InstructorDetailsResponseDto {
    return {
      id: instructor.id,
      name: instructor.name,
      socialName: instructor.socialName,
      email: instructor.email,
      phone: instructor.phone,
      isActive: instructor.isActive,
      createdAt: instructor.createdAt,
      cpf: instructor.cpf,
      birthDate: instructor.birthDate,
      classes: instructor.classes.map((schoolClass) =>
        InstructorDetailsClassDto.fromResult(schoolClass),
      ),
    };
  }
}
