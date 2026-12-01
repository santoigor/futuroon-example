import { ApiProperty } from '@nestjs/swagger';
import {
  CreatedVolunteerResult,
  VolunteerListItem,
} from '../../core/ports/volunteer-repository.port';

type VolunteerStatusValue = 'NOVO' | 'CONTATADO' | 'ATIVO';

export class CreateVolunteerResponseDto {
  @ApiProperty({ example: 'f5f8b6f0-1336-4ad2-b706-2fba3f0ca984' })
  userId: string;

  @ApiProperty({ example: 'f5f8b6f0-1336-4ad2-b706-2fba3f0ca985' })
  volunteerProfileId: string;

  @ApiProperty({ enum: ['NOVO', 'CONTATADO', 'ATIVO'] })
  status: VolunteerStatusValue;

  static fromResult(
    result: CreatedVolunteerResult,
  ): CreateVolunteerResponseDto {
    return {
      userId: result.userId,
      volunteerProfileId: result.volunteerProfileId,
      status: result.status,
    };
  }
}

export class VolunteerListItemResponseDto {
  @ApiProperty({ example: 'f5f8b6f0-1336-4ad2-b706-2fba3f0ca984' })
  userId: string;

  @ApiProperty({ example: 'Maria da Silva' })
  name: string;

  @ApiProperty({ example: 'maria@email.com' })
  email: string;

  @ApiProperty({ required: false, example: '(21)99999-9999' })
  phone?: string | null;

  @ApiProperty({ example: 'Apoio pedagógico' })
  areaOfInterest: string;

  @ApiProperty({ enum: ['NOVO', 'CONTATADO', 'ATIVO'] })
  status: VolunteerStatusValue;

  @ApiProperty({ required: false, example: 'Indicação' })
  source?: string | null;

  @ApiProperty({ example: true })
  hasExperience: boolean;

  @ApiProperty({ example: '2026-02-26T13:00:00.000Z' })
  createdAt: Date;

  static fromResult(item: VolunteerListItem): VolunteerListItemResponseDto {
    return {
      userId: item.userId,
      name: item.name,
      email: item.email,
      phone: item.phone,
      areaOfInterest: item.areaOfInterest,
      status: item.status,
      source: item.source,
      hasExperience: item.hasExperience,
      createdAt: item.createdAt,
    };
  }
}

export class ListVolunteersResponseDto {
  @ApiProperty({ type: [VolunteerListItemResponseDto] })
  data: VolunteerListItemResponseDto[];

  @ApiProperty({ example: 0 })
  page: number;

  @ApiProperty({ example: 10 })
  pageSize: number;

  @ApiProperty({ example: 25 })
  total: number;

  static create(
    data: VolunteerListItemResponseDto[],
    page: number,
    pageSize: number,
    total: number,
  ): ListVolunteersResponseDto {
    return {
      data,
      page,
      pageSize,
      total,
    };
  }
}
