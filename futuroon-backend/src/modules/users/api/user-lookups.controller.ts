import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'; // 👈 Importar

import { ListEthnicRacialService } from '../core/application/list-ethnic-racial.service';
import { ListGenderIdentitiesService } from '../core/application/list-gender-identities.service';
import { ListSexualOrientationsService } from '../core/application/list-sexual-orientations.service';
import { ListEducationalLevelsService } from '../core/application/list-educational-levels.service';
import { EthnicRacialResponseDto } from './dtos/ethnic-racial.response.dto';
import { GenderIdentityResponseDto } from './dtos/gender-identity.response.dto';
import { SexualOrientationResponseDto } from './dtos/sexual-orientation.response.dto';
import { EducationalLevelResponseDto } from './dtos/educational-level.response.dto';

@ApiTags('User Lookups')
@Controller('users/lookups')
export class UserLookupsController {
  constructor(
    private readonly listEthnicRacialService: ListEthnicRacialService,
    private readonly listGenderIdentitiesService: ListGenderIdentitiesService,
    private readonly listSexualOrientationsService: ListSexualOrientationsService,
    private readonly listEducationalLevelsService: ListEducationalLevelsService,
  ) {}

  @Get('ethnic-racial')
  @ApiOperation({ summary: 'Listar opções de identificação étnico-racial' })
  @ApiResponse({
    status: 200,
    description: 'Lista recuperada com sucesso',
    type: [EthnicRacialResponseDto], // 👈 Define que retorna um array desse DTO
  })
  async getEthnicRacial(): Promise<EthnicRacialResponseDto[]> {
    const result = await this.listEthnicRacialService.execute();
    return result.map((item) => new EthnicRacialResponseDto(item));
  }

  @Get('gender-identities')
  @ApiOperation({ summary: 'Listar opções de identidade de gênero' })
  @ApiResponse({
    status: 200,
    description: 'Lista recuperada com sucesso',
    type: [GenderIdentityResponseDto],
  })
  async getGenderIdentities(): Promise<GenderIdentityResponseDto[]> {
    const result = await this.listGenderIdentitiesService.execute();
    return result.map((item) => new GenderIdentityResponseDto(item));
  }

  @Get('sexual-orientations')
  @ApiOperation({ summary: 'Listar opções de orientação sexual' })
  @ApiResponse({
    status: 200,
    description: 'Lista recuperada com sucesso',
    type: [SexualOrientationResponseDto],
  })
  async getSexualOrientations(): Promise<SexualOrientationResponseDto[]> {
    const result = await this.listSexualOrientationsService.execute();
    return result.map((item) => new SexualOrientationResponseDto(item));
  }

  @Get('educational-levels')
  @ApiOperation({ summary: 'Listar opções de nível educacional' })
  @ApiResponse({
    status: 200,
    description: 'Lista recuperada com sucesso',
    type: [EducationalLevelResponseDto],
  })
  async getEducationalLevels(): Promise<EducationalLevelResponseDto[]> {
    const result = await this.listEducationalLevelsService.execute();
    return result.map((item) => new EducationalLevelResponseDto(item));
  }
}
