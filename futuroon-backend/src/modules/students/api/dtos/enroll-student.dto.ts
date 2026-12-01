import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';

class AddressDto {
  @ApiProperty({ example: '01001-000', description: 'CEP do endereço' })
  @IsString({ message: 'O CEP deve ser uma string.' })
  @IsNotEmpty({ message: 'O CEP é obrigatório.' })
  zipCode: string;

  @ApiProperty({ example: 'Praça da Sé', description: 'Logradouro' })
  @IsString({ message: 'A rua deve ser uma string.' })
  @IsNotEmpty({ message: 'A rua é obrigatória.' })
  street: string;

  @ApiProperty({ example: '100', description: 'Número do endereço' })
  @IsString({ message: 'O número deve ser uma string.' })
  @IsNotEmpty({ message: 'O número é obrigatório.' })
  number: string;

  @ApiProperty({
    example: 'Apto 101',
    description: 'Complemento',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'O complemento deve ser uma string.' })
  complement?: string;

  @ApiProperty({ example: 'Sé', description: 'Bairro' })
  @IsString({ message: 'O bairro deve ser uma string.' })
  @IsNotEmpty({ message: 'O bairro é obrigatório.' })
  neighborhood: string;

  @ApiProperty({ example: 'São Paulo', description: 'Cidade' })
  @IsString({ message: 'A cidade deve ser uma string.' })
  @IsNotEmpty({ message: 'A cidade é obrigatória.' })
  city: string;

  @ApiProperty({ example: 'SP', description: 'Estado' })
  @IsString({ message: 'O estado deve ser uma string.' })
  @IsNotEmpty({ message: 'O estado é obrigatório.' })
  state: string;
}

class PersonalInfoDto {
  @ApiProperty({ example: '123.456.789-00', description: 'CPF do aluno' })
  @IsString({ message: 'O CPF deve ser uma string.' })
  @IsNotEmpty({ message: 'O CPF é obrigatório.' })
  cpf: string;

  @ApiProperty({
    example: '2000-01-01',
    description: 'Data de nascimento (YYYY-MM-DD)',
  })
  @IsDateString(
    {},
    {
      message:
        'A data de nascimento deve estar no formato ISO8601 (YYYY-MM-DD).',
    },
  )
  @IsNotEmpty({ message: 'A data de nascimento é obrigatória.' })
  birthDate: string;

  @ApiProperty({
    example: 'Cadeirante',
    description: 'Deficiência',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'A deficiência deve ser uma string.' })
  disability?: string;

  @ApiProperty({ example: 1, description: 'ID da etnia/raça', required: false })
  @IsOptional()
  @IsNumber({}, { message: 'O ID da etnia deve ser um número.' })
  ethnicityId?: number;

  @ApiProperty({
    example: 1,
    description: 'ID da identidade de gênero',
    required: false,
  })
  @IsOptional()
  @IsNumber({}, { message: 'O ID da identidade de gênero deve ser um número.' })
  genderIdentityId?: number;

  @ApiProperty({
    example: 1,
    description: 'ID da orientação sexual',
    required: false,
  })
  @IsOptional()
  @IsNumber({}, { message: 'O ID da orientação sexual deve ser um número.' })
  sexualOrientationId?: number;

  @ApiProperty({
    type: () => AddressDto,
    description: 'Endereço residencial',
  })
  @ValidateNested({ message: 'O endereço contém dados inválidos.' })
  @Type(() => AddressDto)
  address: AddressDto;
}

class SubmittedDocumentsDto {
  @ApiProperty({ example: true, description: 'Cópia do RG entregue' })
  @IsBoolean({ message: 'O campo carteira de identidade deve ser booleano.' })
  identityCard: boolean;

  @ApiProperty({
    example: true,
    description: 'Comprovante de residência entregue',
  })
  @IsBoolean({
    message: 'O campo comprovante de residência deve ser booleano.',
  })
  proofOfResidence: boolean;

  @ApiProperty({
    example: true,
    description: 'Comprovante de escolaridade entregue',
  })
  @IsBoolean({
    message: 'O campo comprovante de escolaridade deve ser booleano.',
  })
  proofOfSchooling: boolean;

  @ApiProperty({
    example: 'Outros documentos',
    description: 'Outros documentos',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'O campo outros documentos deve ser uma string.' })
  other?: string;
}

class ContactDto {
  @ApiProperty({ example: 'Maria da Silva', description: 'Nome do contato' })
  @IsString({ message: 'O nome do contato deve ser uma string.' })
  @IsNotEmpty({ message: 'O nome do contato é obrigatório.' })
  name: string;

  @ApiProperty({
    example: 'Mãe',
    description: 'Relacionamento com o aluno',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'O relacionamento deve ser uma string.' })
  relationship?: string;

  @ApiProperty({
    example: '(11) 91234-5678',
    description: 'Telefone do contato',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'O telefone do contato deve ser uma string.' })
  phone?: string;

  @ApiProperty({
    example: 'Emergência',
    description: 'Tipo de contato',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'O tipo de contato deve ser uma string.' })
  type?: string;
}

@ApiExtraModels(AddressDto, PersonalInfoDto, SubmittedDocumentsDto, ContactDto)
export class EnrollStudentDto {
  @ApiProperty({
    example: 'Joao da Silva',
    description: 'Nome completo do aluno',
  })
  @IsString({ message: 'O nome deve ser uma string.' })
  @IsNotEmpty({ message: 'O nome e obrigatorio.' })
  name: string;

  @ApiProperty({
    example: 'Joao da Silva',
    description: 'Nome social do aluno',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'O nome social deve ser uma string.' })
  socialName?: string;

  @ApiProperty({
    example: 'joao.silva@exemplo.com',
    description: 'E-mail do aluno',
  })
  @IsEmail({}, { message: 'O e-mail deve ser valido.' })
  @IsNotEmpty({ message: 'O e-mail e obrigatorio.' })
  email: string;

  @ApiProperty({
    example: '(11) 98765-4321',
    description: 'Numero de telefone do aluno',
  })
  @IsString({ message: 'O telefone deve ser uma string.' })
  @IsNotEmpty({ message: 'O telefone e obrigatorio.' })
  phone: string;

  @ApiProperty({
    example: 'Engenharia de Software',
    description: 'Nome do curso de interesse',
  })
  @IsString({ message: 'O nome do curso deve ser uma string.' })
  @IsNotEmpty({ message: 'O nome do curso e obrigatorio.' })
  courseName: string;

  @ApiProperty({
    example: 'Dipirona',
    description: 'Alergias conhecidas',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'As alergias devem ser uma string.' })
  allergies?: string;

  @ApiProperty({
    example: 1,
    description: 'ID do nível educacional',
  })
  @IsNumber({}, { message: 'O ID do nível educacional deve ser um número.' })
  @IsNotEmpty({ message: 'O nível educacional é obrigatório.' })
  educationalLevelId: number;

  @ApiProperty({
    type: () => PersonalInfoDto,
    description: 'Informações pessoais',
  })
  @ValidateNested({
    message: 'As informações pessoais contêm dados inválidos.',
  })
  @Type(() => PersonalInfoDto)
  personalInformation: PersonalInfoDto;

  @ApiProperty({
    type: () => SubmittedDocumentsDto,
    description: 'Documentos submetidos',
  })
  @ValidateNested({
    message: 'Os documentos submetidos contêm dados inválidos.',
  })
  @Type(() => SubmittedDocumentsDto)
  submittedDocuments: SubmittedDocumentsDto;

  @ApiProperty({
    type: () => ContactDto,
    isArray: true,
    description: 'Contatos de emergência/responsáveis',
    required: false,
  })
  @IsOptional()
  @ValidateNested({
    each: true,
    message: 'Um ou mais contatos contêm dados inválidos.',
  })
  @Type(() => ContactDto)
  contacts?: ContactDto[];
}
