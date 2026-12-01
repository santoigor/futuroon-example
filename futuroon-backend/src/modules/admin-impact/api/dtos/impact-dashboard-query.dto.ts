import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsOptional, Matches } from 'class-validator';

export class ImpactDashboardQueryDto {
  @ApiProperty({
    description: 'ID do módulo para filtro opcional',
    example: '1',
    required: false,
  })
  @IsOptional()
  @Matches(/^\d+$/, {
    message: 'courseId deve conter apenas números.',
  })
  courseId?: string;

  @ApiProperty({
    description: 'Data inicial em formato ISO-8601',
    example: '2026-01-01T00:00:00.000Z',
    required: false,
  })
  @Transform(({ value }: { value: unknown }) =>
    value === '' || value === undefined || value === null
      ? undefined
      : typeof value === 'string'
        ? value
        : undefined,
  )
  @IsOptional()
  @IsDateString({}, { message: 'startDate deve ser uma data ISO válida.' })
  startDate?: string;

  @ApiProperty({
    description: 'Data final em formato ISO-8601',
    example: '2026-12-31T23:59:59.999Z',
    required: false,
  })
  @Transform(({ value }: { value: unknown }) =>
    value === '' || value === undefined || value === null
      ? undefined
      : typeof value === 'string'
        ? value
        : undefined,
  )
  @IsOptional()
  @IsDateString({}, { message: 'endDate deve ser uma data ISO válida.' })
  endDate?: string;
}
