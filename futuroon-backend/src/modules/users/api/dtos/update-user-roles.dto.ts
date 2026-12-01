import { IsArray, IsEnum, ArrayMinSize } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../permissions/core/domain/enums/user-role.enum';

export class UpdateUserRolesDto {
  @IsArray()
  @IsEnum(UserRole, { each: true })
  @ArrayMinSize(1, { message: 'Pelo menos uma role deve ser fornecida' })
  @ApiProperty({
    enum: UserRole,
    isArray: true,
    example: [UserRole.COORDINATOR, UserRole.INSTRUTOR],
    description: 'Array de roles a serem atribuídas ao usuário',
  })
  roles: UserRole[];
}
