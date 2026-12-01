import { IsDateString, IsInt, IsOptional, IsString } from 'class-validator';

export class UpdatePersonalInformationDto {
  @IsString()
  @IsOptional()
  cpf?: string;

  @IsString()
  @IsOptional()
  phone?: string | null;

  @IsDateString()
  @IsOptional()
  birthDate?: string | null;

  @IsString()
  @IsOptional()
  disability?: string | null;

  @IsInt()
  @IsOptional()
  ethnicityId?: number | null;

  @IsInt()
  @IsOptional()
  genderIdentityId?: number | null;

  @IsInt()
  @IsOptional()
  sexualOrientationId?: number | null;

  @IsString()
  @IsOptional()
  addressId?: string | null;
}
