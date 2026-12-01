import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { InstructorClassStatusFilter } from '../../core/domain/enums/instructor-class-status-filter.enum';

export class ListInstructorClassesQueryDto {
  @ApiProperty({
    required: false,
    enum: InstructorClassStatusFilter,
    example: InstructorClassStatusFilter.EM_ANDAMENTO,
  })
  @IsEnum(InstructorClassStatusFilter, { message: 'status inválido.' })
  @IsOptional()
  status?: InstructorClassStatusFilter;
}
