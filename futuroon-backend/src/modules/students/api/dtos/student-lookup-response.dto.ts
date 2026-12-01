import { ApiProperty } from '@nestjs/swagger';

export class StudentLookupResponseDto {
  @ApiProperty({
    example: 'f2d2785b-3e95-4f9d-9d8f-9fe47e5c4a01',
    description: 'ID do estudante',
  })
  id: string;

  @ApiProperty({
    example: 'Ana Souza',
    description: 'Nome do estudante',
  })
  name: string;

  static fromDomain(domain: {
    id: string;
    name: string;
  }): StudentLookupResponseDto {
    const dto = new StudentLookupResponseDto();
    dto.id = domain.id;
    dto.name = domain.name;
    return dto;
  }
}
