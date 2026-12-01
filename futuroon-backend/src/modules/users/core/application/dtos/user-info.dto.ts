import { IsInt, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { EducationalLevel } from '../../domain/educational-level.entity';

export class UserInfoDto {
  @IsString()
  email?: string | null;

  @IsString()
  phone?: string | null;

  @IsString()
  name?: string | null;

  @IsString()
  socialName?: string | null;

  @IsString()
  personalInformationId?: string | null;

  @IsInt()
  @IsOptional()
  educationalLevelId?: number | null;

  @ValidateNested()
  @Type(() => EducationalLevel)
  educationalLevel?: EducationalLevel | null;

  constructor(user: {
    email?: string | null;
    phone?: string | null;
    name?: string | null;
    socialName?: string | null;
    personalInformationId?: string | null;
    educationalLevelId?: number | null;
    educationalLevel?: EducationalLevel | null;
  }) {
    this.email = user.email ?? null;
    this.phone = user.phone ?? null;
    this.name = user.name ?? null;
    this.socialName = user.socialName ?? null;
    this.personalInformationId = user.personalInformationId ?? null;
    this.educationalLevelId = user.educationalLevelId ?? null;
    this.educationalLevel = user.educationalLevel ?? null;
  }
}
