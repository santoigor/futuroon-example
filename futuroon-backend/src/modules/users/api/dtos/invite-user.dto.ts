import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

export class InviteUserDto {
  @ApiProperty({
    example: 'joao.silva@empresa.com',
    description: 'E-mail corporativo do usuário',
  })
  @IsNotEmpty({ message: 'O e-mail é obrigatório.' })
  @IsEmail({}, { message: 'O e-mail informado é inválido.' })
  email: string;

  @ApiProperty({ example: 'João Silva', description: 'Nome completo' })
  @IsNotEmpty({ message: 'O nome é obrigatório.' })
  @IsString({ message: 'O nome deve ser um texto.' })
  name: string;

  @ApiProperty({
    example: 'João da Silva',
    description: 'Nome social (opcional)',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'O nome social deve ser um texto.' })
  socialName?: string;

  @ApiProperty({
    enum: UserRole,
    isArray: true,
    example: [UserRole.COORDINATOR, UserRole.HUMAN_RESOURCES],
    description: 'Lista de cargos de permissão do usuário',
  })
  @IsNotEmpty({ message: 'A lista de cargos é obrigatória.' })
  @IsArray({ message: 'Os cargos devem ser enviados em formato de lista.' })
  @ArrayMinSize(1, { message: 'Informe pelo menos um cargo.' })
  @IsEnum(UserRole, {
    each: true, // 👈 Valida cada item do array individualmente
    message: `Os cargos devem ser: ${Object.values(UserRole).join(', ')}`,
  })
  roles: UserRole[]; // 👈 Renomeado para plura
}
