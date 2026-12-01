import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../core/domain/enums/user-role.enum';
import { Permission } from '../../core/domain/permission.entity';

export class PermissionResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({
    enum: UserRole,
    example: UserRole.INSTRUTOR,
    description: 'Código do módulo/papel de acesso',
  })
  module: UserRole;

  @ApiProperty({
    example: 'Permite gerenciar usuários e turmas',
    nullable: true,
  })
  description: string | null;

  static fromDomain(entity: Permission): PermissionResponseDto {
    return {
      id: entity.id!,
      module: entity.module,
      description: entity.description,
    };
  }
}
