import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class BootstrapAdminRequestDto {
  @ApiProperty({
    example: 'admin@futuroon.org',
    description: 'E-mail do administrador que será criado no bootstrap',
  })
  @IsNotEmpty({ message: 'O e-mail é obrigatório.' })
  @IsEmail({}, { message: 'O e-mail informado é inválido.' })
  email: string;

  @ApiProperty({
    example: 'Administrador Bootstrap',
    description: 'Nome do administrador que será criado',
  })
  @IsNotEmpty({ message: 'O nome é obrigatório.' })
  @IsString({ message: 'O nome deve ser um texto.' })
  name: string;

  @ApiProperty({
    example: 'Admin Bootstrap',
    description: 'Nome social do administrador (opcional)',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'O nome social deve ser um texto.' })
  socialName?: string;
}
