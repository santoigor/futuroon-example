import {
  Body,
  Controller,
  Delete,
  Get, // 👈 Importe Get
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '@/modules/auth/api/decorators/current-user.decorator';
import type { UserPayload } from '@/modules/auth/infra/strategies/jwt.strategy';

import { InviteUserService } from '@/modules/users/core/application/invite-user.service';
import { ListUsersService } from '@/modules/users/core/application/list-users.service'; // 👈 Importe
import { ListPendingUsersService } from '@/modules/users/core/application/list-pending-users.service'; // 👈 Importe
import { ListInstructorsService } from '@/modules/users/core/application/list-instructors.service';
import { ListInstructorsDirectoryService } from '@/modules/users/core/application/list-instructors-directory.service';
import { GetInstructorDetailsService } from '@/modules/users/core/application/get-instructor-details.service';
import { RedefineVolunteerPasswordService } from '@/modules/users/core/application/redefine-volunteer-password.service';
import { UpdateUserAdminService } from '@/modules/users/core/application/update-user-admin.service';
import { UpdateUserRolesService } from '@/modules/users/core/application/update-user-roles.service';
import { ToggleUserStatusService } from '@/modules/users/core/application/toggle-user-status.service';
import { DeleteUserService } from '@/modules/users/core/application/delete-user.service';

import { InviteUserDto } from './dtos/invite-user.dto';
import { InviteUserResponseDto } from './dtos/invite-user-response.dto';
import { UserResponseDto } from './dtos/user-response.dto'; // 👈 Importe
import { PendingUserResponseDto } from './dtos/pending-user-response.dto'; // 👈 Importe
import { InstructorLookupResponseDto } from './dtos/instructor-lookup-response.dto';
import { ListInstructorsDirectoryQueryDto } from './dtos/list-instructors-directory-query.dto';
import {
  InstructorDirectoryItemDto,
  ListInstructorsDirectoryResponseDto,
} from './dtos/list-instructors-directory-response.dto';
import { InstructorDetailsResponseDto } from './dtos/instructor-details-response.dto';
import { RedefineVolunteerPasswordDto } from './dtos/redefine-volunteer-password.dto';
import { RedefineVolunteerPasswordResponseDto } from './dtos/redefine-volunteer-password-response.dto';
import { UpdateUserAdminDto } from './dtos/update-user-admin.dto';
import { UpdateUserRolesDto } from './dtos/update-user-roles.dto';
import { ListUsersQueryDto } from './dtos/list-users-query.dto';

import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { UserRole } from '../../permissions/core/domain/enums/user-role.enum';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';
import { JwtAuthGuard } from '@/shared/api/guards/jwt-auth.guard';
import { GetUserManagementByIdService } from '../core/application/get-user-management-by-id.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(
    private readonly inviteUserService: InviteUserService,
    private readonly listUsersService: ListUsersService, // 👈 Injeção
    private readonly getUserManagementByIdService: GetUserManagementByIdService,
    private readonly listPendingUsersService: ListPendingUsersService, // 👈 Injeção
    private readonly listInstructorsService: ListInstructorsService,
    private readonly listInstructorsDirectoryService: ListInstructorsDirectoryService,
    private readonly getInstructorDetailsService: GetInstructorDetailsService,
    private readonly redefineVolunteerPasswordService: RedefineVolunteerPasswordService,
    private readonly updateUserAdminService: UpdateUserAdminService,
    private readonly updateUserRolesService: UpdateUserRolesService,
    private readonly toggleUserStatusService: ToggleUserStatusService,
    private readonly deleteUserService: DeleteUserService,
    private readonly transactionManager: ITransactionManager,
  ) {}

  // =================================================================
  // 🟢 ROTA: Convidar Usuário
  // =================================================================
  @Post('invite')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR) // Admin também deveria poder convidar
  @ApiOperation({
    summary: 'Convida um novo usuário',
    description:
      'Cria um usuário com senha temporária e atribui o perfil de acesso.',
  })
  @ApiResponse({
    status: 201,
    type: InviteUserResponseDto,
  })
  @ApiResponse({ status: 409, description: 'E-mail já cadastrado.' })
  @ApiStandardErrors([400, 401, 403, 429, 500])
  async invite(@Body() dto: InviteUserDto): Promise<InviteUserResponseDto> {
    return this.transactionManager.run(() =>
      this.inviteUserService.execute({
        email: dto.email,
        name: dto.name,
        socialName: dto.socialName,
        roles: dto.roles,
      }),
    );
  }

  @Get('pending')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Lista usuários com pendência de senha',
    description:
      'Retorna usuários que ainda não trocaram a senha inicial (exibe hash/dados sensíveis).',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de usuários pendentes.',
    type: [PendingUserResponseDto],
  })
  @ApiStandardErrors([401, 403, 500])
  async listPending(): Promise<PendingUserResponseDto[]> {
    const users = await this.listPendingUsersService.execute();

    return users.map((u) => PendingUserResponseDto.fromDomain(u));
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Lista todos os usuários',
    description:
      'Retorna usuários com filtros por role, busca textual e status.',
  })
  @ApiResponse({
    status: 200,
    type: [UserResponseDto],
  })
  @ApiStandardErrors([401, 403, 500])
  async listAll(
    @Query() query: ListUsersQueryDto,
    @CurrentUser() currentUser: UserPayload | null,
  ): Promise<UserResponseDto[]> {
    const users = await this.listUsersService.execute(
      {
        role: query.role,
        search: query.search,
        status:
          query.status === undefined
            ? undefined
            : query.status.toLowerCase() === 'true',
      },
      currentUser?.roles,
    );

    return users.map((u) => UserResponseDto.fromDomain(u));
  }

  @Get('instructors')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Lista usuarios instrutores',
    description: 'Retorna usuarios com role INSTRUTOR para dropdown.',
  })
  @ApiResponse({ status: 200, type: [InstructorLookupResponseDto] })
  @ApiStandardErrors([401, 403, 500])
  async listInstructors(): Promise<InstructorLookupResponseDto[]> {
    const users = await this.listInstructorsService.execute();
    return users.map((u) => InstructorLookupResponseDto.fromDomain(u));
  }

  @Get('instructors/directory')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Lista paginada de instrutores para gestão',
    description:
      'Retorna instrutores com busca por nome/e-mail/telefone, filtro por status, contagem de turmas e um resumo para os cartões da tela.',
  })
  @ApiResponse({ status: 200, type: ListInstructorsDirectoryResponseDto })
  @ApiStandardErrors([401, 403, 500])
  async listInstructorsDirectory(
    @Query() query: ListInstructorsDirectoryQueryDto,
  ): Promise<ListInstructorsDirectoryResponseDto> {
    const page = query.page ?? 0;
    const pageSize = query.pageSize ?? 10;

    const result = await this.listInstructorsDirectoryService.execute({
      page,
      pageSize,
      search: query.search,
      status:
        query.status === undefined
          ? undefined
          : query.status.toLowerCase() === 'true',
    });

    return ListInstructorsDirectoryResponseDto.create(
      result.items.map((item) => InstructorDirectoryItemDto.fromResult(item)),
      page,
      pageSize,
      result.total,
      result.summary,
    );
  }

  @Get('instructors/:id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Detalhar instrutor',
    description:
      'Retorna os dados cadastrais do instrutor e as turmas que ele ministra.',
  })
  @ApiResponse({ status: 200, type: InstructorDetailsResponseDto })
  @ApiStandardErrors([401, 403, 404, 500])
  async getInstructorDetails(
    @Param('id', new ParseUUIDPipe({ version: '4' })) userId: string,
  ): Promise<InstructorDetailsResponseDto> {
    const instructor = await this.getInstructorDetailsService.execute(userId);
    return InstructorDetailsResponseDto.fromResult(instructor);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
  @ApiOperation({
    summary: 'Buscar usuário por ID',
    description: 'Retorna os detalhes de um usuário pelo identificador.',
  })
  @ApiResponse({ status: 200, type: UserResponseDto })
  @ApiStandardErrors([401, 403, 404, 500])
  async getById(
    @Param('id', new ParseUUIDPipe({ version: '4' })) userId: string,
    @CurrentUser() currentUser: UserPayload | null,
  ): Promise<UserResponseDto> {
    const user = await this.getUserManagementByIdService.execute(
      userId,
      currentUser?.roles,
    );
    return UserResponseDto.fromDomain(user);
  }

  @Post('volunteer/redefine-password')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Redefine senha de usuário voluntário',
    description:
      'Gera nova senha aleatória para o usuário e marca mustChangePassword como true.',
  })
  @ApiResponse({
    status: 200,
    type: RedefineVolunteerPasswordResponseDto,
  })
  @ApiStandardErrors([400, 401, 403, 404, 500])
  async redefineVolunteerPassword(
    @Body() dto: RedefineVolunteerPasswordDto,
  ): Promise<RedefineVolunteerPasswordResponseDto> {
    return this.transactionManager.run(() =>
      this.redefineVolunteerPasswordService.execute({
        userId: dto.userId,
      }),
    );
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Atualiza dados principais de um usuário (Admin)',
    description:
      'Atualiza nome, e-mail, telefone e faz upsert do CPF em personal_information.',
  })
  @ApiResponse({ status: 200, type: UserResponseDto })
  @ApiStandardErrors([400, 401, 403, 404, 409, 500])
  async updateByAdmin(
    @Param('id') userId: string,
    @Body() dto: UpdateUserAdminDto,
  ): Promise<UserResponseDto> {
    return this.transactionManager.run(async () => {
      const updatedUser = await this.updateUserAdminService.execute(userId, {
        name: dto.name,
        email: dto.email,
        cpf: dto.cpf,
        phone: dto.phone,
      });

      return UserResponseDto.fromDomain(updatedUser);
    });
  }

  @Patch(':id/status')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Alterna status de acesso de usuário (Admin)',
    description: 'Alterna o campo isActive para bloquear/desbloquear acesso.',
  })
  @ApiResponse({ status: 200, type: UserResponseDto })
  @ApiStandardErrors([401, 403, 404, 500])
  async toggleStatus(@Param('id') userId: string): Promise<UserResponseDto> {
    return this.transactionManager.run(async () => {
      const updatedUser = await this.toggleUserStatusService.execute(userId);
      return UserResponseDto.fromDomain(updatedUser);
    });
  }

  @Patch(':id/roles')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Atualiza roles de um usuário (Admin)',
    description:
      'Atribui novas roles a um usuário, substituindo as anteriores.',
  })
  @ApiResponse({
    status: 200,
    description: 'Roles atualizadas com sucesso.',
    type: UserResponseDto,
  })
  @ApiStandardErrors([400, 401, 403, 404, 500])
  async updateRoles(
    @Param('id') userId: string,
    @Body() dto: UpdateUserRolesDto,
  ): Promise<UserResponseDto> {
    return this.transactionManager.run(async () => {
      const updatedUser = await this.updateUserRolesService.execute(userId, {
        roles: dto.roles,
      });
      return UserResponseDto.fromDomain(updatedUser);
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Anonimiza usuário do sistema (Admin)',
    description:
      'Realiza anonimização de dados pessoais e desativa acesso, preservando referências históricas.',
  })
  @ApiResponse({ status: 204, description: 'Usuário anonimizado com sucesso.' })
  @ApiStandardErrors([401, 403, 404, 500])
  async deleteByAdmin(@Param('id') userId: string): Promise<void> {
    await this.transactionManager.run(async () => {
      await this.deleteUserService.execute(userId);
    });
  }
}
