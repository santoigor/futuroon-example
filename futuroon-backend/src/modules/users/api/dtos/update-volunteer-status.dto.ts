import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

type VolunteerStatusValue = 'NOVO' | 'CONTATADO' | 'ATIVO';

export class UpdateVolunteerStatusDto {
  @ApiProperty({ enum: ['NOVO', 'CONTATADO', 'ATIVO'], example: 'CONTATADO' })
  @IsEnum(['NOVO', 'CONTATADO', 'ATIVO'], {
    message: 'status deve ser NOVO, CONTATADO ou ATIVO',
  })
  status: VolunteerStatusValue;
}
