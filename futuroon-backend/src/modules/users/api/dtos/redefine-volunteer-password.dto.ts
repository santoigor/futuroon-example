import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class RedefineVolunteerPasswordDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID do usuário que terá a senha redefinida',
  })
  @IsUUID('4', { message: 'userId deve ser um UUID válido' })
  userId: string;
}
