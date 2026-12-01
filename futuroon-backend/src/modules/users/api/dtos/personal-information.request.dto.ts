import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { CreateAddressDto, UpdateAddressDto } from './address.request.dto';

@ApiExtraModels(CreateAddressDto, UpdateAddressDto)
export class CreatePersonalInformationRequestDto {
  @ApiProperty({ example: '123.456.789-00', description: 'CPF' })
  @IsString()
  @IsNotEmpty()
  cpf: string;

  @ApiProperty({ example: '(21) 99999-9999', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'João da Silva', required: false })
  @IsString()
  @IsOptional()
  socialName?: string;

  @ApiProperty({ example: '1990-01-01', required: false })
  @IsDateString()
  @IsOptional()
  birthDate?: string;

  @ApiProperty({ description: 'Descrição da deficiência', required: false })
  @IsString()
  @IsOptional()
  disability?: string;

  @ApiProperty({
    example: 1,
    description: 'ID do nível educacional',
    required: false,
  })
  @IsInt()
  @IsOptional()
  educationalLevelId?: number;

  @ApiProperty({
    type: () => CreateAddressDto,
    description: 'Dados do endereço',
  })
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => CreateAddressDto)
  address: CreateAddressDto;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  ethnicityId?: number;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  genderIdentityId?: number;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  sexualOrientationId?: number;
}

@ApiExtraModels(CreateAddressDto, UpdateAddressDto)
export class UpdatePersonalInformationRequestDto {
  @ApiProperty({
    example: '123.456.789-00',
    description: 'CPF',
    required: false,
  })
  @IsString()
  @IsOptional()
  cpf?: string;

  @ApiProperty({ example: '(21) 99999-9999', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'João da Silva', required: false })
  @IsString()
  @IsOptional()
  socialName?: string;

  @ApiProperty({ example: '1990-01-01', required: false })
  @IsDateString()
  @IsOptional()
  birthDate?: string;

  @ApiProperty({ description: 'Descrição da deficiência', required: false })
  @IsString()
  @IsOptional()
  disability?: string;

  @ApiProperty({
    example: 1,
    description: 'ID do nível educacional',
    required: false,
  })
  @IsInt()
  @IsOptional()
  educationalLevelId?: number;

  @ApiProperty({ type: () => UpdateAddressDto, required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateAddressDto)
  address?: UpdateAddressDto;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  ethnicityId?: number;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  genderIdentityId?: number;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  sexualOrientationId?: number;
}
