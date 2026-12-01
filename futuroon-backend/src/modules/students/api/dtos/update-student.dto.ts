import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

class StudentUpdateAddressDto {
  @ApiProperty({
    example: 'uuid',
    description: 'ID do endereço (se atualização)',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'O ID do endereço deve ser uma string.' })
  id?: string;

  @ApiProperty({ example: '01001-000', required: false })
  @IsOptional()
  @IsString({ message: 'O CEP deve ser uma string.' })
  zipCode?: string;

  @ApiProperty({ example: 'Praça da Sé', required: false })
  @IsOptional()
  @IsString({ message: 'A rua deve ser uma string.' })
  street?: string;

  @ApiProperty({ example: '100', required: false })
  @IsOptional()
  @IsString({ message: 'O número deve ser uma string.' })
  number?: string;

  @ApiProperty({ example: 'Apto 101', required: false })
  @IsOptional()
  @IsString({ message: 'O complemento deve ser uma string.' })
  complement?: string;

  @ApiProperty({ example: 'Sé', required: false })
  @IsOptional()
  @IsString({ message: 'O bairro deve ser uma string.' })
  neighborhood?: string;

  @ApiProperty({ example: 'São Paulo', required: false })
  @IsOptional()
  @IsString({ message: 'A cidade deve ser uma string.' })
  city?: string;

  @ApiProperty({ example: 'SP', required: false })
  @IsOptional()
  @IsString({ message: 'O estado deve ser uma string.' })
  state?: string;
}

class UpdatePersonalInfoDto {
  @ApiProperty({ example: '123.456.789-00', required: false })
  @IsOptional()
  @IsString({ message: 'O CPF deve ser uma string.' })
  cpf?: string;

  @ApiProperty({ example: '2000-01-01', required: false })
  @IsOptional()
  @IsDateString(
    {},
    {
      message:
        'A data de nascimento deve estar no formato ISO8601 (YYYY-MM-DD).',
    },
  )
  birthDate?: string;

  @ApiProperty({ example: 'Nenhuma', required: false })
  @IsOptional()
  @IsString({ message: 'A deficiência deve ser uma string.' })
  disability?: string;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsNumber({}, { message: 'O ID da etnia deve ser um número.' })
  ethnicityId?: number;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsNumber({}, { message: 'O ID da identidade de gênero deve ser um número.' })
  genderIdentityId?: number;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsNumber({}, { message: 'O ID da orientação sexual deve ser um número.' })
  sexualOrientationId?: number;

  @ApiProperty({ type: () => StudentUpdateAddressDto, required: false })
  @IsOptional()
  @ValidateNested({ message: 'O endereço contém dados inválidos.' })
  @Type(() => StudentUpdateAddressDto)
  address?: StudentUpdateAddressDto;
}

class UpdateSubmittedDocumentsDto {
  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean({ message: 'O campo carteira de identidade deve ser booleano.' })
  identityCard?: boolean;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean({
    message: 'O campo comprovante de residência deve ser booleano.',
  })
  proofOfResidence?: boolean;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean({
    message: 'O campo comprovante de escolaridade deve ser booleano.',
  })
  proofOfSchooling?: boolean;

  @ApiProperty({ example: 'Declaração escolar', required: false })
  @IsOptional()
  @IsString({ message: 'O campo outros documentos deve ser uma string.' })
  other?: string;
}

export class UpdateContactDto {
  @ApiProperty({
    example: 'uuid',
    description: 'ID do contato (para atualização)',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'O ID do contato deve ser uma string.' })
  id?: string;

  @ApiProperty({ example: 'Nome do Contato', required: false })
  @IsOptional()
  @IsString({ message: 'O nome do contato deve ser uma string.' })
  name?: string;

  @ApiProperty({ example: 'Pai', required: false })
  @IsOptional()
  @IsString({ message: 'O relacionamento deve ser uma string.' })
  relationship?: string;

  @ApiProperty({ example: '(11) 99999-9999', required: false })
  @IsOptional()
  @IsString({ message: 'O telefone do contato deve ser uma string.' })
  phone?: string;

  @ApiProperty({ example: 'Responsável legal', required: false })
  @IsOptional()
  @IsString({ message: 'O tipo de contato deve ser uma string.' })
  type?: string;
}

@ApiExtraModels(
  StudentUpdateAddressDto,
  UpdatePersonalInfoDto,
  UpdateSubmittedDocumentsDto,
  UpdateContactDto,
)
export class UpdateStudentDto {
  @ApiProperty({ example: 'João Detalhe', required: false })
  @IsOptional()
  @IsString({ message: 'O nome deve ser uma string.' })
  name?: string;

  @ApiProperty({ example: 'João da Silva', required: false })
  @IsOptional()
  @IsString({ message: 'O nome social deve ser uma string.' })
  socialName?: string;

  @ApiProperty({ example: '(11) 98888-8888', required: false })
  @IsOptional()
  @IsString({ message: 'O telefone deve ser uma string.' })
  phone?: string;

  @ApiProperty({ example: 'joao.novo@email.com', required: false })
  @IsOptional()
  @IsString({ message: 'O e-mail deve ser uma string.' })
  email?: string;

  @ApiProperty({ example: 'Nenhuma', required: false })
  @IsOptional()
  @IsString({ message: 'As alergias devem ser uma string.' })
  allergies?: string;

  @ApiProperty({ example: 'MATRICULADO', required: false })
  @IsOptional()
  @IsString({ message: 'O status deve ser uma string.' })
  status?: string;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsNumber({}, { message: 'O ID do nível educacional deve ser um número.' })
  educationalLevelId?: number;

  @ApiProperty({ type: () => UpdatePersonalInfoDto, required: false })
  @IsOptional()
  @ValidateNested({
    message: 'As informações pessoais contêm dados inválidos.',
  })
  @Type(() => UpdatePersonalInfoDto)
  personalInformation?: UpdatePersonalInfoDto;

  @ApiProperty({ type: () => UpdateSubmittedDocumentsDto, required: false })
  @IsOptional()
  @ValidateNested({
    message: 'Os documentos submetidos contêm dados inválidos.',
  })
  @Type(() => UpdateSubmittedDocumentsDto)
  submittedDocuments?: UpdateSubmittedDocumentsDto;

  @ApiProperty({
    type: () => UpdateContactDto,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @ValidateNested({
    each: true,
    message: 'Um ou mais contatos contêm dados inválidos.',
  })
  @Type(() => UpdateContactDto)
  contacts?: UpdateContactDto[];
}
