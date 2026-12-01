import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';

export class ListCourseTagsQueryDto {
  @ApiProperty({
    description: 'Direcao da ordenacao por nome',
    enum: ['asc', 'desc'],
    required: false,
    example: 'asc',
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return 'asc';
    return String(value).toLowerCase();
  })
  @IsEnum(['asc', 'desc'], { message: 'sortOrder deve ser asc ou desc' })
  @IsOptional()
  sortOrder?: 'asc' | 'desc';
}
