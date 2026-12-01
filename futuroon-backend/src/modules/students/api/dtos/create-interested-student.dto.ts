import { IsEmail, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInterestedStudentDto {
  @ApiProperty({
    example: 'João da Silva',
    description: 'Nome completo do aluno',
  })
  @IsString({ message: 'O nome deve ser uma string.' })
  @IsNotEmpty({ message: 'O nome é obrigatório.' })
  name: string;

  @ApiProperty({
    example: 'joao.silva@exemplo.com',
    description: 'E-mail do aluno',
  })
  @IsEmail({}, { message: 'O e-mail deve ser válido.' })
  @IsNotEmpty({ message: 'O e-mail é obrigatório.' })
  email: string;

  @ApiProperty({
    example: '(11) 98765-4321',
    description: 'Número de telefone do aluno',
  })
  @IsString({ message: 'O telefone deve ser uma string.' })
  @IsNotEmpty({ message: 'O telefone é obrigatório.' })
  phone: string;

  @ApiProperty({
    example: 18,
    description: 'Idade do aluno interessado',
  })
  @IsInt({ message: 'A idade deve ser um número inteiro.' })
  @Min(0, { message: 'A idade deve ser maior ou igual a 0.' })
  age: number;

  @ApiProperty({
    example: 'Engenharia de Software',
    description: 'Nome do curso de interesse',
  })
  @IsString({ message: 'O nome do curso deve ser uma string.' })
  @IsNotEmpty({ message: 'O nome do curso é obrigatório.' })
  courseName: string;
}
