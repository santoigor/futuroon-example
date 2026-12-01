import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class RegisterPersonalInformationDto {
  @IsString()
  @IsNotEmpty()
  cpf: string;

  @IsDateString()
  @IsNotEmpty()
  birthDate?: string;

  @IsString()
  @IsOptional()
  disability?: string;

  @IsNumber()
  @IsOptional()
  ethnicityId?: number;

  @IsNumber()
  @IsOptional()
  genderIdentityId?: number;

  @IsNumber()
  @IsOptional()
  sexualOrientationId?: number;

  @IsString()
  @IsOptional()
  addressId?: string;
}
