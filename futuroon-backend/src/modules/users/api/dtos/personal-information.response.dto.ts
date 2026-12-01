import { ApiProperty } from '@nestjs/swagger';
import { PersonalInformation } from '../../core/domain/personal-information.entity';
import { AddressResponseDto } from './address.response.dto';
import { EthnicRacialResponseDto } from './ethnic-racial.response.dto';
import { GenderIdentityResponseDto } from './gender-identity.response.dto';
import { SexualOrientationResponseDto } from './sexual-orientation.response.dto';
import { EducationalLevelResponseDto } from './educational-level.response.dto';

export class PersonalInformationResponseDto {
  @ApiProperty({ example: 'info-uuid-123', description: 'ID do perfil' })
  id: string;

  @ApiProperty({ example: '123.456.789-00', description: 'CPF' })
  cpf: string;

  @ApiProperty({ example: 'João da Silva', description: 'Nome' })
  name?: string | null;

  @ApiProperty({ example: 'João da Silva', description: 'Nome social' })
  socialName?: string | null;

  @ApiProperty({
    example: '(21) 99999-9999',
    description: 'Telefone',
    nullable: true,
  })
  phone?: string | null;

  @ApiProperty({
    example: 'user@email.com',
    description: 'E-mail do usuário',
    nullable: true,
  })
  email?: string | null;

  @ApiProperty({
    example: '1990-01-01',
    description: 'Data de nascimento',
    nullable: true,
  })
  birthDate?: Date | null;

  @ApiProperty({ type: () => EducationalLevelResponseDto, nullable: true })
  educationalLevel?: EducationalLevelResponseDto | null;

  @ApiProperty({
    example: 'Nenhuma',
    description: 'Deficiência (se houver)',
    nullable: true,
  })
  disability?: string | null;

  // 👇 Objetos Aninhados (Carregados via Lazy Loading na Entidade)

  @ApiProperty({ type: () => AddressResponseDto, nullable: true })
  address?: AddressResponseDto | null;

  @ApiProperty({ type: () => EthnicRacialResponseDto, nullable: true })
  ethnicity?: EthnicRacialResponseDto | null;

  @ApiProperty({ type: () => GenderIdentityResponseDto, nullable: true })
  genderIdentity?: GenderIdentityResponseDto | null;

  @ApiProperty({ type: () => SexualOrientationResponseDto, nullable: true })
  sexualOrientation?: SexualOrientationResponseDto | null;

  constructor(
    entity: PersonalInformation,
    phone?: string | null,
    email?: string | null,
    name?: string | null,
    socialName?: string | null,
    educationalLevel?: EducationalLevelResponseDto | null,
  ) {
    this.id = entity.id!;
    this.cpf = entity.cpf;
    this.name = name;
    this.socialName = socialName;
    this.phone = phone;
    this.email = email;
    this.birthDate = entity.birthDate;
    this.educationalLevel = educationalLevel ?? null;
    this.disability = entity.disability;

    // Mapeamento dos Relacionamentos se existirem na entidade
    if (entity.address) {
      this.address = new AddressResponseDto(entity.address);
    }
    if (entity.ethnicity) {
      this.ethnicity = new EthnicRacialResponseDto(entity.ethnicity);
    }
    if (entity.genderIdentity) {
      this.genderIdentity = new GenderIdentityResponseDto(
        entity.genderIdentity,
      );
    }
    if (entity.sexualOrientation) {
      this.sexualOrientation = new SexualOrientationResponseDto(
        entity.sexualOrientation,
      );
    }
  }
}
