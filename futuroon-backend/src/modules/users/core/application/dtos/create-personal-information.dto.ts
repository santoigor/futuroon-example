import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreatePersonalInformationDto {
  @IsString()
  @IsNotEmpty()
  cpf: string;

  @IsDateString()
  @IsOptional()
  birthDate?: string;

  @IsString()
  @IsOptional()
  disability?: string;

  @IsInt()
  @IsOptional()
  ethnicityId?: number;

  @IsInt()
  @IsOptional()
  genderIdentityId?: number;

  @IsInt()
  @IsOptional()
  sexualOrientationId?: number;

  @IsString()
  @IsNotEmpty()
  addressId: string;
}
