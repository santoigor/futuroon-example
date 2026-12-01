import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';

type VolunteerStatusValue = 'NOVO' | 'CONTATADO' | 'ATIVO';

export class ListVolunteersQueryDto {
  @ApiProperty({ required: false, example: 0, type: Number })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return 0;
    return Number(value);
  })
  @IsNumber({}, { message: 'page deve ser número' })
  @Min(0, { message: 'page deve ser no mínimo 0' })
  @IsOptional()
  page?: number;

  @ApiProperty({ required: false, example: 10, type: Number })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return 10;
    return Number(value);
  })
  @IsNumber({}, { message: 'pageSize deve ser número' })
  @Min(1, { message: 'pageSize deve ser no mínimo 1' })
  @IsOptional()
  pageSize?: number;

  @ApiProperty({ required: false, example: 'maria' })
  @IsOptional()
  @IsString({ message: 'search deve ser string' })
  search?: string;

  @ApiProperty({
    required: false,
    enum: ['NOVO', 'CONTATADO', 'ATIVO'],
  })
  @IsOptional()
  @IsEnum(['NOVO', 'CONTATADO', 'ATIVO'], {
    message: 'status deve ser NOVO, CONTATADO ou ATIVO',
  })
  status?: VolunteerStatusValue;

  @ApiProperty({ required: false, example: 'Apoio pedagógico' })
  @IsOptional()
  @IsString({ message: 'areaOfInterest deve ser string' })
  areaOfInterest?: string;
}
