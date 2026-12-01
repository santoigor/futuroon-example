import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateUserAdminDto {
  @ApiProperty({ example: 'João da Silva', description: 'Nome do usuário' })
  @IsString({ message: 'name deve ser uma string.' })
  @IsNotEmpty({ message: 'name é obrigatório.' })
  name: string;

  @ApiProperty({
    example: 'joao.silva@futuroon.org',
    description: 'E-mail do usuário',
  })
  @IsEmail({}, { message: 'email deve ser um endereço de e-mail válido.' })
  @IsNotEmpty({ message: 'email é obrigatório.' })
  email: string;

  @ApiProperty({
    example: '123.456.789-00',
    description: 'CPF para atualização no perfil pessoal',
  })
  @IsString({ message: 'cpf deve ser uma string.' })
  @IsNotEmpty({ message: 'cpf é obrigatório.' })
  cpf: string;

  @ApiProperty({
    example: '(21) 99999-9999',
    description: 'Telefone do usuário',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'phone deve ser uma string.' })
  phone?: string;
}
