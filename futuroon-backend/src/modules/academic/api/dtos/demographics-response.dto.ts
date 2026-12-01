import { ApiProperty } from '@nestjs/swagger';
import { DemographicsResult } from '../../core/ports/metrics-reports-repository.port';

class DemographicItemResponseDto {
  @ApiProperty({ example: 'Centro' })
  label: string;

  @ApiProperty({ example: 42 })
  total: number;
}

export class DemographicsResponseDto {
  @ApiProperty({ type: [DemographicItemResponseDto] })
  neighborhoods: DemographicItemResponseDto[];

  @ApiProperty({ type: [DemographicItemResponseDto] })
  genders: DemographicItemResponseDto[];

  @ApiProperty({ type: [DemographicItemResponseDto] })
  ethnicities: DemographicItemResponseDto[];

  static fromResult(result: DemographicsResult): DemographicsResponseDto {
    return {
      neighborhoods: result.neighborhoods,
      genders: result.genders,
      ethnicities: result.ethnicities,
    };
  }
}
