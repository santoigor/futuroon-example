import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '@/shared/api/guards/roles.guard';

import { GetPersonalInformationService } from '../core/application/get-personal-information.service';
import { GetUserWithPersonalInformationService } from '../core/application/get-user-with-personal-information.service';
import { CreateUserProfileCompleteService } from '../core/application/create-user-profile-complete.service';
import { UpdateUserProfileCompleteService } from '../core/application/update-user-profile-complete.service';
import {
  CreateUserProfileCompleteCommand,
  UpdateUserProfileCompleteCommand,
} from '../core/application/commands/user-profile-complete.command';

import { GetUserByIdService } from '../core/application/get-user-by-id.service';

import { PersonalInformationResponseDto } from './dtos/personal-information.response.dto';
import { EducationalLevelResponseDto } from './dtos/educational-level.response.dto';
import {
  CreatePersonalInformationRequestDto,
  UpdatePersonalInformationRequestDto,
} from './dtos/personal-information.request.dto';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';

@ApiTags('User Profile')
@ApiBearerAuth()
@Controller('users/profile')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class UserPersonalInformationController {
  constructor(
    private readonly getProfileService: GetPersonalInformationService,
    private readonly transactionManager: ITransactionManager,
    private readonly getUserByIdService: GetUserByIdService,
    private readonly getUserWithPersonalInformationService: GetUserWithPersonalInformationService,
    private readonly createUserProfileCompleteService: CreateUserProfileCompleteService,
    private readonly updateUserProfileCompleteService: UpdateUserProfileCompleteService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Criar perfil completo (Dados Pessoais + Endereço)',
  })
  @ApiResponse({
    status: 201,
    description: 'Perfil criado com sucesso',
    type: PersonalInformationResponseDto,
  })
  @ApiStandardErrors([400, 401, 409])
  async create(
    @Req() req: Request & { user?: { id?: string } },
    @Body() dto: CreatePersonalInformationRequestDto,
  ): Promise<PersonalInformationResponseDto> {
    const userId = req.user?.id;
    if (!userId) throw new UnauthorizedException();

    const command: CreateUserProfileCompleteCommand = {
      cpf: dto.cpf,
      phone: dto.phone,
      socialName: dto.socialName,
      birthDate: dto.birthDate,
      disability: dto.disability,
      educationalLevelId: dto.educationalLevelId,
      ethnicityId: dto.ethnicityId,
      genderIdentityId: dto.genderIdentityId,
      sexualOrientationId: dto.sexualOrientationId,
      address: {
        zipCode: dto.address.zipCode,
        street: dto.address.street,
        number: dto.address.number,
        complement: dto.address.complement,
        neighborhood: dto.address.neighborhood,
        city: dto.address.city,
        state: dto.address.state,
      },
    };

    const createdProfile = await this.transactionManager.run(() =>
      this.createUserProfileCompleteService.execute(userId, command),
    );

    // Buscar dados do usuário para retornar email e phone
    const user = await this.getUserByIdService.execute(userId);
    const educationalLevel = user?.educationalLevel
      ? new EducationalLevelResponseDto(user.educationalLevel)
      : null;
    return new PersonalInformationResponseDto(
      createdProfile,
      user?.phone,
      user?.email,
      user?.name,
      user?.socialName ?? null,
      educationalLevel,
    );
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buscar meu perfil' })
  @ApiResponse({
    status: 200,
    type: PersonalInformationResponseDto,
  })
  @ApiStandardErrors([401, 404])
  async get(
    @Req() req: Request & { user?: { id?: string } },
  ): Promise<PersonalInformationResponseDto> {
    const userId = req.user?.id;
    if (!userId) throw new UnauthorizedException();

    const user =
      await this.getUserWithPersonalInformationService.execute(userId);
    const result = await this.getProfileService.execute(
      user.personalInformationId!,
    );

    const educationalLevel = user?.educationalLevel
      ? new EducationalLevelResponseDto(user.educationalLevel)
      : null;
    return new PersonalInformationResponseDto(
      result,
      user?.phone ?? null,
      user?.email ?? null,
      user?.name ?? null,
      user?.socialName ?? null,
      educationalLevel,
    );
  }

  @Patch()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualizar meu perfil e/ou endereço' })
  @ApiResponse({
    status: 200,
    type: PersonalInformationResponseDto,
  })
  @ApiStandardErrors([400, 401, 404])
  async update(
    @Req() req: Request & { user?: { id?: string } },
    @Body() dto: UpdatePersonalInformationRequestDto,
  ): Promise<PersonalInformationResponseDto> {
    const userId = req.user?.id;
    if (!userId) throw new UnauthorizedException();

    const command: UpdateUserProfileCompleteCommand = {
      cpf: dto.cpf,
      phone: dto.phone,
      socialName: dto.socialName,
      birthDate: dto.birthDate,
      disability: dto.disability,
      educationalLevelId: dto.educationalLevelId,
      ethnicityId: dto.ethnicityId,
      genderIdentityId: dto.genderIdentityId,
      sexualOrientationId: dto.sexualOrientationId,
      address: dto.address
        ? {
            zipCode: dto.address.zipCode,
            street: dto.address.street,
            number: dto.address.number,
            complement: dto.address.complement,
            neighborhood: dto.address.neighborhood,
            city: dto.address.city,
            state: dto.address.state,
          }
        : undefined,
    };

    return this.transactionManager.run(async () => {
      const finalResult = await this.updateUserProfileCompleteService.execute(
        userId,
        command,
      );
      const user = await this.getUserByIdService.execute(userId);
      const educationalLevel = user?.educationalLevel
        ? new EducationalLevelResponseDto(user.educationalLevel)
        : null;
      return new PersonalInformationResponseDto(
        finalResult,
        user?.phone ?? null,
        user?.email ?? null,
        user?.name ?? null,
        user?.socialName ?? null,
        educationalLevel,
      );
    });
  }
}
