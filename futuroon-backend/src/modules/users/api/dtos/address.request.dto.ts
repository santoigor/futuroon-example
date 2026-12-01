import { ApiProperty, PartialType } from '@nestjs/swagger'; // 👈 Importação correta para funcionar no Swagger
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateAddressDto {
  @ApiProperty({ example: '24000-000', description: 'CEP do endereço' })
  @IsString()
  @IsNotEmpty()
  zipCode: string;

  @ApiProperty({ example: 'Rua das Flores', description: 'Logradouro' })
  @IsString()
  @IsNotEmpty()
  street: string;

  @ApiProperty({ example: '42', description: 'Número do imóvel' })
  @IsString()
  @IsNotEmpty()
  number: string;

  @ApiProperty({
    example: 'Apto 101',
    description: 'Complemento do endereço',
    required: false,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  complement?: string;

  @ApiProperty({ example: 'Centro', description: 'Bairro' })
  @IsString()
  @IsNotEmpty()
  neighborhood: string;

  @ApiProperty({ example: 'Niterói', description: 'Cidade' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 'RJ', description: 'Sigla do Estado (UF)' })
  @IsString()
  @IsNotEmpty()
  state: string;
}

// Ao usar o PartialType do @nestjs/swagger, ele herda automaticamente
// todos os @ApiProperty acima, tornando-os opcionais (required: false)
export class UpdateAddressDto extends PartialType(CreateAddressDto) {}
