import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, ValidateNested } from 'class-validator';
import { EnrollStudentDto } from './enroll-student.dto';

@ApiExtraModels(EnrollStudentDto)
export class EnrollManyStudentsDto {
  @ApiProperty({
    type: () => EnrollStudentDto,
    isArray: true,
    description: 'Lista de alunos para matricula em lote',
    example: [
      {
        name: 'Joao da Silva',
        socialName: 'Joao da Silva',
        email: 'joao@exemplo.com',
        phone: '(11) 98765-4321',
        courseName: 'Engenharia de Software',
        educationalLevelId: 1,
        allergies: 'Dipirona',
        personalInformation: {
          cpf: '123.456.789-00',
          birthDate: '2000-01-01',
          disability: 'Cadeirante',
          ethnicityId: 1,
          genderIdentityId: 1,
          sexualOrientationId: 1,
          address: {
            zipCode: '01001-000',
            street: 'Praca da Se',
            number: '100',
            complement: 'Apto 101',
            neighborhood: 'Se',
            city: 'Sao Paulo',
            state: 'SP',
          },
        },
        submittedDocuments: {
          identityCard: true,
          proofOfResidence: true,
          proofOfSchooling: true,
          other: 'Outros documentos',
        },
        contacts: [
          {
            name: 'Maria',
            relationship: 'Mae',
            phone: '(11) 99999-9999',
            type: 'Emergencia',
          },
        ],
      },
    ],
  })
  @IsArray({ message: 'Students deve ser um array.' })
  @ArrayMinSize(1, { message: 'Deve haver pelo menos 1 aluno na lista.' })
  @ValidateNested({ each: true })
  @Type(() => EnrollStudentDto)
  students: EnrollStudentDto[];
}
