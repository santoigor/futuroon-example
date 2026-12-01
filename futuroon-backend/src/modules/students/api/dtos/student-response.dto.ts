import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { Student } from '../../core/domain/student.entity';
import { EthnicRacial } from '@/modules/users/core/domain/ethnic-racial.entity';
import { GenderIdentity } from '@/modules/users/core/domain/gender-identity.entity';
import { SexualOrientation } from '@/modules/users/core/domain/sexual-orientation.entity';
import { EducationalLevel } from '@/modules/users/core/domain/educational-level.entity';

class StudentAddressResponseDto {
  @ApiProperty({ example: 'uuid' }) id: string;
  @ApiProperty({ example: '01001-000' }) zipCode: string;
  @ApiProperty({ example: 'Praça da Sé' }) street: string;
  @ApiProperty({ example: '100' }) number: string;
  @ApiProperty({ example: 'Apto 101', required: false }) complement?: string;
  @ApiProperty({ example: 'Sé' }) neighborhood: string;
  @ApiProperty({ example: 'São Paulo' }) city: string;
  @ApiProperty({ example: 'SP' }) state: string;
}

class StudentEthnicRacialResponseDto {
  @ApiProperty({ example: 1 }) id: number;
  @ApiProperty({ example: 'Parda' }) name: string;
  @ApiProperty({ required: false, nullable: true, example: 'Mestiça' })
  ethnicity?: string | null;

  static fromEntity(entity: EthnicRacial): StudentEthnicRacialResponseDto {
    const dto = new StudentEthnicRacialResponseDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.ethnicity = entity.ethnicity ?? null;
    return dto;
  }
}

class StudentGenderIdentityResponseDto {
  @ApiProperty({ example: 1 }) id: number;
  @ApiProperty({ example: 'Mulher Cisgênero' }) name: string;

  static fromEntity(entity: GenderIdentity): StudentGenderIdentityResponseDto {
    const dto = new StudentGenderIdentityResponseDto();
    dto.id = entity.id;
    dto.name = entity.name;
    return dto;
  }
}

class StudentSexualOrientationResponseDto {
  @ApiProperty({ example: 1 }) id: number;
  @ApiProperty({ example: 'Heterossexual' }) name: string;

  static fromEntity(
    entity: SexualOrientation,
  ): StudentSexualOrientationResponseDto {
    const dto = new StudentSexualOrientationResponseDto();
    dto.id = entity.id;
    dto.name = entity.name;
    return dto;
  }
}

class StudentEducationalLevelResponseDto {
  @ApiProperty({ example: 1 }) id: number;
  @ApiProperty({ example: 'Médio Completo' }) level: string;

  static fromEntity(
    entity: EducationalLevel,
  ): StudentEducationalLevelResponseDto {
    const dto = new StudentEducationalLevelResponseDto();
    dto.id = entity.id!;
    dto.level = entity.level;
    return dto;
  }
}

class PersonalInfoResponseDto {
  @ApiProperty({ example: 'uuid' }) id: string;
  @ApiProperty({ example: '123.456.789-00' }) cpf: string;
  @ApiProperty({ type: Date, example: '2000-01-01' }) birthDate: Date | null;
  @ApiProperty({ required: false, nullable: true }) disability?: string | null;
  @ApiProperty({ required: false, nullable: true, example: 1 })
  ethnicityId?: number | null;
  @ApiProperty({ required: false, nullable: true, example: 1 })
  genderIdentityId?: number | null;
  @ApiProperty({ required: false, nullable: true, example: 1 })
  sexualOrientationId?: number | null;
  @ApiProperty({ type: () => StudentAddressResponseDto })
  address?: StudentAddressResponseDto;
  @ApiProperty({ type: () => StudentEthnicRacialResponseDto, nullable: true })
  ethnicity?: StudentEthnicRacialResponseDto | null;
  @ApiProperty({ type: () => StudentGenderIdentityResponseDto, nullable: true })
  genderIdentity?: StudentGenderIdentityResponseDto | null;
  @ApiProperty({
    type: () => StudentSexualOrientationResponseDto,
    nullable: true,
  })
  sexualOrientation?: StudentSexualOrientationResponseDto | null;
}

class SubmittedDocumentsResponseDto {
  @ApiProperty({ example: '1' }) id: string; // BigInt to string
  @ApiProperty({ example: true }) identityCard: boolean;
  @ApiProperty({ example: true }) proofOfResidence: boolean;
  @ApiProperty({ example: true }) proofOfSchooling: boolean;
  @ApiProperty({ required: false }) other?: string;
}

class ContactResponseDto {
  @ApiProperty({ example: '1' }) id: string; // BigInt to string
  @ApiProperty({ example: 'Maria' }) name: string;
  @ApiProperty({ required: false, example: 'Mãe' }) relationship?: string;
  @ApiProperty({ required: false, example: '(11) 99999-9999' }) phone?: string;
  @ApiProperty({ required: false, example: 'Emergência' }) type?: string;
}

@ApiExtraModels(
  StudentAddressResponseDto,
  StudentEthnicRacialResponseDto,
  StudentGenderIdentityResponseDto,
  StudentSexualOrientationResponseDto,
  StudentEducationalLevelResponseDto,
  PersonalInfoResponseDto,
  SubmittedDocumentsResponseDto,
  ContactResponseDto,
)
export class StudentResponseDto {
  @ApiProperty({ example: 'uuid' }) id: string;
  @ApiProperty({ required: false, example: 'João' }) name?: string;
  @ApiProperty({ required: false, example: 'João da Silva' })
  socialName?: string;
  @ApiProperty({ required: false, example: 'joao@email.com' }) email?: string;
  @ApiProperty({ required: false, example: '(11) 99999-9999' }) phone?: string;
  @ApiProperty({ example: 'MATRICULADO' }) status: string;
  @ApiProperty({ required: false, example: 'Nenhuma' }) allergies?: string;
  @ApiProperty({ required: false, example: '1' }) courseOfInterestId?: string;
  @ApiProperty({
    type: () => StudentEducationalLevelResponseDto,
    required: false,
  })
  educationalLevel?: StudentEducationalLevelResponseDto;

  @ApiProperty({ type: () => PersonalInfoResponseDto, required: false })
  personalInformation?: PersonalInfoResponseDto;

  @ApiProperty({ type: () => SubmittedDocumentsResponseDto, required: false })
  submittedDocuments?: SubmittedDocumentsResponseDto;

  @ApiProperty({
    type: () => ContactResponseDto,
    isArray: true,
    required: false,
  })
  contacts?: ContactResponseDto[];

  static fromEntity(student: Student): StudentResponseDto {
    const dto = new StudentResponseDto();

    dto.id = student.id!;
    dto.name = student.name;
    dto.socialName = student.socialName;
    dto.email = student.email;
    dto.phone = student.phone;
    dto.status = student.status;
    dto.allergies = student.allergies;
    dto.courseOfInterestId = student.courseOfInterestId?.toString();

    if (student.personalInformation) {
      const pi = student.personalInformation;
      const piDto = new PersonalInfoResponseDto();
      piDto.id = pi.id!;
      piDto.cpf = pi.cpf;
      piDto.birthDate = pi.birthDate ?? null;
      piDto.disability = pi.disability;
      piDto.ethnicityId = pi.ethnicityId ?? null;
      piDto.genderIdentityId = pi.genderIdentityId ?? null;
      piDto.sexualOrientationId = pi.sexualOrientationId ?? null;

      if (pi.ethnicity) {
        piDto.ethnicity = StudentEthnicRacialResponseDto.fromEntity(
          pi.ethnicity,
        );
      }
      if (pi.genderIdentity) {
        piDto.genderIdentity = StudentGenderIdentityResponseDto.fromEntity(
          pi.genderIdentity,
        );
      }
      if (pi.sexualOrientation) {
        piDto.sexualOrientation =
          StudentSexualOrientationResponseDto.fromEntity(pi.sexualOrientation);
      }

      if (pi.address) {
        const addr = pi.address;
        const addrDto = new StudentAddressResponseDto();
        addrDto.id = addr.id!;
        addrDto.zipCode = addr.zipCode;
        addrDto.street = addr.street;
        addrDto.number = addr.number;
        addrDto.complement = addr.complement ?? undefined;
        addrDto.neighborhood = addr.neighborhood;
        addrDto.city = addr.city;
        addrDto.state = addr.state;
        piDto.address = addrDto;
      }
      dto.personalInformation = piDto;
    }

    if (student.submittedDocuments) {
      const docs = student.submittedDocuments;
      const docsDto = new SubmittedDocumentsResponseDto();
      docsDto.id = docs.id!.toString();
      docsDto.identityCard = docs.identityCard;
      docsDto.proofOfResidence = docs.proofOfResidence;
      docsDto.proofOfSchooling = docs.proofOfSchooling;
      docsDto.other = docs.other;
      dto.submittedDocuments = docsDto;
    }

    if (student.educationalLevel) {
      dto.educationalLevel = StudentEducationalLevelResponseDto.fromEntity(
        student.educationalLevel,
      );
    }

    if (student.contacts) {
      dto.contacts = student.contacts.map((c) => {
        const cDto = new ContactResponseDto();
        cDto.id = c.id!.toString();
        cDto.name = c.name;
        cDto.relationship = c.relationship;
        cDto.phone = c.phone;
        cDto.type = c.type;
        return cDto;
      });
    }

    return dto;
  }
}
