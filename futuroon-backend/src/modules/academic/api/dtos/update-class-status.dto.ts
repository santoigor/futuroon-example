import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { ClassStatus } from '../../core/domain/enums/class-status.enum';

export class UpdateClassStatusDto {
  @ApiProperty({ enum: ClassStatus, example: ClassStatus.EM_ANDAMENTO })
  @IsEnum(ClassStatus, { message: 'status invalido' })
  status: ClassStatus;
}
