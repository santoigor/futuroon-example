import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Ip,
  Param,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';

import { LoginService } from '../core/application/login.service';
import { FindUserByEmailService } from '@/modules/users/core/application/find-user-by-email.service';
import { RedefinePasswordService } from '../core/application/redefine-password.service';

import { LoginDto } from './dtos/login.dto';
import { LoginResponseDto } from './dtos/login-response.dto';
import { RedefinePasswordDto } from './dtos/redefine-password.dto';
import { RedefinePasswordResponseDto } from './dtos/redefine-password-response.dto';
import { LogoutService } from '../core/application/logout.service';
import { ApiStandardErrors } from '@/shared/api/decorators/api-standard-errors.decorator';
import { Roles } from '@/shared/api/decorators/roles.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { ListUserSessionsService } from '../core/application/list-user-sessions.service';
import { RevokeUserSessionService } from '../core/application/revoke-user-session.service';
import { ListUserSessionsResponseDto } from './dtos/list-user-sessions-response.dto';
import { TerminateSessionParamsDto } from './dtos/terminate-session-params.dto';
import { TerminateSessionResponseDto } from './dtos/terminate-session-response.dto';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { ITransactionManager } from '@/shared/core/ports/transaction-manager.port';
import { RolesGuard } from '@/shared/api/guards/roles.guard';
import { extractClientIp } from '@/shared/api/helpers/extract-client-ip.helper';
import { extractUserAgent } from '@/shared/api/helpers/extract-user-agent.helper';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginService: LoginService,
    private readonly findUserService: FindUserByEmailService,
    private readonly logoutService: LogoutService,
    private readonly redefinePasswordService: RedefinePasswordService,
    private readonly listUserSessionsService: ListUserSessionsService,
    private readonly revokeUserSessionService: RevokeUserSessionService,
    private readonly transactionManager: ITransactionManager,
  ) {}
  @Post('redefine-password')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(
    UserRole.ADMIN,
    UserRole.DEVELOPER,
    UserRole.HUMAN_RESOURCES,
    UserRole.COORDINATOR,
    UserRole.INSTRUTOR,
  )
  @ApiOperation({ summary: 'Redefine a senha do usuário autenticado' })
  @ApiResponse({
    status: 200,
    type: RedefinePasswordResponseDto,
    description: 'Senha redefinida com sucesso.',
  })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado.' })
  @ApiResponse({ status: 400, description: 'Senha inválida.' })
  async redefinePassword(
    @CurrentUser('id') userId: string,
    @Body() dto: RedefinePasswordDto,
  ): Promise<RedefinePasswordResponseDto> {
    await this.transactionManager.run(async () => {
      await this.redefinePasswordService.execute({
        userId,
        newPassword: dto.newPassword,
      });
    });
    return { message: 'Senha redefinida com sucesso.' };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Autentica um usuário',
    description:
      'Verifica as credenciais e retorna os tokens de acesso (acesso e renovação).',
  })
  @ApiResponse({
    status: 200,
    description: 'Login realizado com sucesso.',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description:
      'Credenciais inválidas (E-mail não encontrado ou senha incorreta).',
  })
  @ApiStandardErrors([400, 429, 500])
  async login(
    @Body() dto: LoginDto,
    @Ip() ipAddress: string,
    @Req() req: Request,
  ): Promise<LoginResponseDto> {
    const user = await this.findUserService.execute(dto.email);

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    const userAgent = extractUserAgent(req);
    const clientIp = extractClientIp(req, ipAddress);

    return this.transactionManager.run(() =>
      this.loginService.execute({
        user,
        password: dto.password,
        ipAddress: clientIp,
        userAgent,
      }),
    );
  }

  @Get('sessions')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @ApiOperation({
    summary: 'Lista as sessoes ativas do usuario autenticado',
  })
  @ApiResponse({
    status: 200,
    description: 'Sessoes listadas com sucesso.',
    type: ListUserSessionsResponseDto,
  })
  @ApiStandardErrors([401, 500])
  async listSessions(
    @CurrentUser('id') userId: string,
    @CurrentUser('sessionId') sessionId: string,
  ): Promise<ListUserSessionsResponseDto> {
    const result = await this.listUserSessionsService.execute({
      userId,
      currentSessionId: sessionId,
    });

    return ListUserSessionsResponseDto.fromResult(result);
  }

  @Delete('sessions/:sessionId')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @ApiOperation({
    summary: 'Encerra uma sessao ativa em outro dispositivo',
  })
  @ApiResponse({
    status: 200,
    description: 'Sessao encerrada com sucesso.',
    type: TerminateSessionResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Somente a sessao mais antiga pode encerrar outras sessoes.',
  })
  @ApiStandardErrors([400, 401, 404, 500])
  async terminateSession(
    @CurrentUser('id') userId: string,
    @CurrentUser('sessionId') sessionId: string,
    @Param() params: TerminateSessionParamsDto,
  ): Promise<TerminateSessionResponseDto> {
    await this.transactionManager.run(() =>
      this.revokeUserSessionService.execute({
        userId,
        currentSessionId: sessionId,
        targetSessionId: params.sessionId,
      }),
    );

    return { message: 'Sessao encerrada com sucesso.' };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @ApiOperation({ summary: 'Encerra a sessão atual (logout)' })
  @ApiResponse({ status: 200, description: 'Logout realizado com sucesso.' })
  @ApiStandardErrors([401, 500])
  async logout(@CurrentUser('sessionId') sessionId: string): Promise<void> {
    if (!sessionId) {
      throw new UnauthorizedException('Sessão inválida para logout.');
    }

    await this.transactionManager.run(() =>
      this.logoutService.execute(sessionId),
    );
  }
}
