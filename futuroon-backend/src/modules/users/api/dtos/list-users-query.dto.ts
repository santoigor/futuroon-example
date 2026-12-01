import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBooleanString, IsEnum, IsOptional, IsString } from 'class-validator';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

export class ListUsersQueryDto {
  @ApiPropertyOptional({ enum: UserRole, description: 'Filtrar por role' })
  @IsOptional()
  @IsEnum(UserRole, { message: 'role inválido.' })
  role?: UserRole;

  @ApiPropertyOptional({
    description: 'Busca por nome, e-mail ou telefone',
    example: 'maria',
  })
  @IsOptional()
  @IsString({ message: 'search deve ser uma string.' })
  search?: string;

  @ApiPropertyOptional({
    description: 'Status ativo/inativo do usuário',
    example: 'true',
  })
  @IsOptional()
  @IsBooleanString({ message: 'status deve ser true ou false.' })
  status?: string;
}
