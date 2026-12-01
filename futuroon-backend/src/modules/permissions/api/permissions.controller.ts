import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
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

import { ListPermissionsService } from '../core/application/list-permissions.service';
import { PermissionResponseDto } from './dtos/permission-response.dto';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { UserRole } from '../core/domain/enums/user-role.enum';

@ApiTags('Permissions')
@ApiBearerAuth()
@Controller('permissions')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class PermissionsController {
  constructor(
    private readonly listPermissionsService: ListPermissionsService,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.COORDINATOR, UserRole.HUMAN_RESOURCES)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Lista todos os perfis de acesso',
    description:
      'Retorna a lista de roles disponíveis para cadastro de usuários.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista retornada com sucesso.',
    type: [PermissionResponseDto],
  })
  @ApiStandardErrors([401, 500])
  async list(): Promise<PermissionResponseDto[]> {
    const permissions = await this.listPermissionsService.execute();

    return permissions.map((p) => PermissionResponseDto.fromDomain(p));
  }
}
