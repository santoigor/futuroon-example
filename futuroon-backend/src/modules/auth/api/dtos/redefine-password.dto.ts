import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, MaxLength } from 'class-validator';

export class RedefinePasswordDto {
  @ApiProperty({
    example: 'novaSenhaForte123',
    description: 'Nova senha do usuário',
    minLength: 8,
    maxLength: 64,
  })
  @IsString({ message: 'A senha deve ser uma string.' })
  @MinLength(8, { message: 'A senha deve ter pelo menos 8 caracteres.' })
  @MaxLength(64, { message: 'A senha deve ter no máximo 64 caracteres.' })
  newPassword: string;
}
