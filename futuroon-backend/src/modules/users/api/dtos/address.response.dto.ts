import { ApiProperty } from '@nestjs/swagger';
import { Address } from '../../core/domain/address.entity';

export class AddressResponseDto {
  @ApiProperty({ example: 'uuid-1234', description: 'ID do endereço' })
  id: string;

  @ApiProperty({ example: '24000-000', description: 'CEP' })
  zipCode: string;

  @ApiProperty({ example: 'Rua das Flores', description: 'Logradouro' })
  street: string;

  @ApiProperty({ example: '42', description: 'Número' })
  number: string;

  @ApiProperty({
    example: 'Apto 101',
    description: 'Complemento',
    required: false,
    nullable: true,
  })
  complement?: string | null;

  @ApiProperty({ example: 'Centro', description: 'Bairro' })
  neighborhood: string;

  @ApiProperty({ example: 'Niterói', description: 'Cidade' })
  city: string;

  @ApiProperty({ example: 'RJ', description: 'Estado (UF)' })
  state: string;

  constructor(entity: Address) {
    this.id = entity.id!;
    this.zipCode = entity.zipCode;
    this.street = entity.street;
    this.number = entity.number;
    this.complement = entity.complement;
    this.neighborhood = entity.neighborhood;
    this.city = entity.city;
    this.state = entity.state;
  }
}
