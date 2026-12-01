import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { CreatePublicVolunteerService } from '../core/application/create-public-volunteer.service';
import { ListVolunteersService } from '../core/application/list-volunteers.service';
import { UpdateVolunteerStatusService } from '../core/application/update-volunteer-status.service';
import { CreateVolunteerDto } from './dtos/create-volunteer.dto';
import { ListVolunteersQueryDto } from './dtos/list-volunteers-query.dto';
import {
  CreateVolunteerResponseDto,
  ListVolunteersResponseDto,
  VolunteerListItemResponseDto,
} from './dtos/volunteer-response.dto';
import { UpdateVolunteerStatusDto } from './dtos/update-volunteer-status.dto';

@ApiTags('Users Volunteers')
@Controller('users/volunteers')
export class UsersVolunteersController {
  constructor(
    private readonly createPublicVolunteerService: CreatePublicVolunteerService,
    private readonly listVolunteersService: ListVolunteersService,
    private readonly updateVolunteerStatusService: UpdateVolunteerStatusService,
    private readonly transactionManager: ITransactionManager,
  ) {}

  @Post('public')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Cadastro público de voluntário',
    description:
      'Cria Address, PersonalInformation, User, UserPermission de voluntário e VolunteerProfile em transação atômica.',
  })
  @ApiResponse({ status: 201, type: CreateVolunteerResponseDto })
  @ApiStandardErrors([400, 409, 422, 500])
  async createPublic(
    @Body() body: CreateVolunteerDto,
  ): Promise<CreateVolunteerResponseDto> {
    return this.transactionManager.run(async () => {
      const created = await this.createPublicVolunteerService.execute({
        personalInformation: {
          name: body.personalInformation.name,
          email: body.personalInformation.email,
          phone: body.personalInformation.phone,
          birthDate: body.personalInformation.birthDate,
          genderIdentityId: body.personalInformation.genderIdentityId,
          ethnicityId: body.personalInformation.ethnicityId,
          cpf: body.personalInformation.cpf,
          address: {
            zipCode: body.personalInformation.address.zipCode,
            street: body.personalInformation.address.street,
            number: body.personalInformation.address.number,
            complement: body.personalInformation.address.complement,
            neighborhood: body.personalInformation.address.neighborhood,
            city: body.personalInformation.address.city,
            state: body.personalInformation.address.state,
          },
        },
        volunteerProfile: {
          areaOfInterest: body.volunteerProfile.areaOfInterest,
          motivation: body.volunteerProfile.motivation,
          skills: body.volunteerProfile.skills,
          availability: body.volunteerProfile.availability,
          hasExperience: body.volunteerProfile.hasExperience,
          source: body.volunteerProfile.source,
        },
      });

      return CreateVolunteerResponseDto.fromResult(created);
    });
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR, UserRole.HUMAN_RESOURCES)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @ApiOperation({
    summary: 'Listar voluntários',
    description:
      'Lista paginada de usuários com permissão de voluntário, com filtros por busca, status e área de interesse.',
  })
  @ApiResponse({ status: 200, type: ListVolunteersResponseDto })
  @ApiStandardErrors([400, 401, 403, 500])
  async list(
    @Query() query: ListVolunteersQueryDto,
  ): Promise<ListVolunteersResponseDto> {
    const page = Number(query.page ?? 0);
    const pageSize = Number(query.pageSize ?? 10);

    const result = await this.listVolunteersService.execute({
      page,
      pageSize,
      search: query.search,
      status: query.status,
      areaOfInterest: query.areaOfInterest,
    });

    return ListVolunteersResponseDto.create(
      result.data.map((item) => VolunteerListItemResponseDto.fromResult(item)),
      page,
      pageSize,
      result.total,
    );
  }

  @Patch(':id/status')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR, UserRole.HUMAN_RESOURCES)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @ApiOperation({ summary: 'Atualizar status do voluntário' })
  @ApiResponse({ status: 200, type: VolunteerListItemResponseDto })
  @ApiStandardErrors([400, 401, 403, 404, 500])
  async updateStatus(
    @Param('id') userId: string,
    @Body() body: UpdateVolunteerStatusDto,
  ): Promise<VolunteerListItemResponseDto> {
    const result = await this.transactionManager.run(() =>
      this.updateVolunteerStatusService.execute(userId, body.status),
    );

    return VolunteerListItemResponseDto.fromResult(result);
  }
}
