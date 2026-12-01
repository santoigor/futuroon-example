import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

class VolunteerAddressDto {
  @ApiProperty({ example: '24000-000' })
  @IsString({ message: 'zipCode deve ser string' })
  @IsNotEmpty({ message: 'zipCode é obrigatório' })
  zipCode: string;

  @ApiProperty({ example: 'Rua das Flores' })
  @IsString({ message: 'street deve ser string' })
  @IsNotEmpty({ message: 'street é obrigatório' })
  street: string;

  @ApiProperty({ example: '100' })
  @IsString({ message: 'number deve ser string' })
  @IsNotEmpty({ message: 'number é obrigatório' })
  number: string;

  @ApiProperty({ required: false, example: 'Apto 201' })
  @IsOptional()
  @IsString({ message: 'complement deve ser string' })
  complement?: string;

  @ApiProperty({ example: 'Centro' })
  @IsString({ message: 'neighborhood deve ser string' })
  @IsNotEmpty({ message: 'neighborhood é obrigatório' })
  neighborhood: string;

  @ApiProperty({ example: 'Niterói' })
  @IsString({ message: 'city deve ser string' })
  @IsNotEmpty({ message: 'city é obrigatório' })
  city: string;

  @ApiProperty({ example: 'RJ' })
  @IsString({ message: 'state deve ser string' })
  @IsNotEmpty({ message: 'state é obrigatório' })
  state: string;
}

class VolunteerPersonalInformationDto {
  @ApiProperty({ example: 'Maria da Silva' })
  @IsString({ message: 'name deve ser string' })
  @IsNotEmpty({ message: 'name é obrigatório' })
  name: string;

  @ApiProperty({ example: 'maria@email.com' })
  @IsEmail({}, { message: 'email deve ser válido' })
  @IsNotEmpty({ message: 'email é obrigatório' })
  email: string;

  @ApiProperty({ required: false, example: '(21)99999-9999' })
  @IsOptional()
  @IsString({ message: 'phone deve ser string' })
  phone?: string;

  @ApiProperty({ required: false, example: '1997-03-10' })
  @IsOptional()
  @IsDateString({}, { message: 'birthDate deve ser uma data válida ISO' })
  birthDate?: string;

  @ApiProperty({ required: false, example: 1 })
  @IsOptional()
  @IsInt({ message: 'genderIdentityId deve ser número inteiro' })
  genderIdentityId?: number;

  @ApiProperty({ required: false, example: 1 })
  @IsOptional()
  @IsInt({ message: 'ethnicityId deve ser número inteiro' })
  ethnicityId?: number;

  @ApiProperty({
    required: false,
    example: '12345678900',
    description:
      'CPF opcional para o cadastro público. Quando ausente, o sistema gera um identificador interno.',
  })
  @IsOptional()
  @IsString({ message: 'cpf deve ser string' })
  cpf?: string;

  @ApiProperty({ type: () => VolunteerAddressDto })
  @ValidateNested()
  @Type(() => VolunteerAddressDto)
  address: VolunteerAddressDto;
}

class VolunteerProfileDto {
  @ApiProperty({ example: 'Apoio pedagógico' })
  @IsString({ message: 'areaOfInterest deve ser string' })
  @IsNotEmpty({ message: 'areaOfInterest é obrigatório' })
  areaOfInterest: string;

  @ApiProperty({ example: 'Quero contribuir com a comunidade.' })
  @IsString({ message: 'motivation deve ser string' })
  @IsNotEmpty({ message: 'motivation é obrigatório' })
  motivation: string;

  @ApiProperty({ example: 'Comunicação, organização de eventos' })
  @IsString({ message: 'skills deve ser string' })
  @IsNotEmpty({ message: 'skills é obrigatório' })
  skills: string;

  @ApiProperty({ example: 'Noites de terça e quinta' })
  @IsString({ message: 'availability deve ser string' })
  @IsNotEmpty({ message: 'availability é obrigatório' })
  availability: string;

  @ApiProperty({ example: true })
  @IsBoolean({ message: 'hasExperience deve ser booleano' })
  hasExperience: boolean;

  @ApiProperty({ required: false, example: 'Indicação' })
  @IsOptional()
  @IsString({ message: 'source deve ser string' })
  source?: string;
}

export class CreateVolunteerDto {
  @ApiProperty({ type: () => VolunteerPersonalInformationDto })
  @ValidateNested()
  @Type(() => VolunteerPersonalInformationDto)
  personalInformation: VolunteerPersonalInformationDto;

  @ApiProperty({ type: () => VolunteerProfileDto })
  @ValidateNested()
  @Type(() => VolunteerProfileDto)
  volunteerProfile: VolunteerProfileDto;
}
