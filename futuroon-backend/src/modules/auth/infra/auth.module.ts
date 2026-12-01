import { AuthController } from '../api/auth.controller';
import { LoginService } from '../core/application/login.service';
import { LogoutService } from '../core/application/logout.service';
import { GetSessionFromAccessTokenService } from '../core/application/get-session-from-access-token.service';
import { RedefinePasswordService } from '../core/application/redefine-password.service';
import { ListUserSessionsService } from '../core/application/list-user-sessions.service';
import { RevokeUserSessionService } from '../core/application/revoke-user-session.service';
import { PrismaSessionRepository } from './database/prisma-session-repository.adapter';
import { ISessionRepository } from '../core/ports/session-repository.port';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { env } from '@/env';
import type { StringValue } from 'ms';
import { UsersModule } from '@/modules/users/infra/users.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { Global, Module } from '@nestjs/common';

@Global()
@Module({
  imports: [
    PassportModule,
    UsersModule,
    JwtModule.register({
      global: true,
      secret: env.JWT_SECRET,
      // JWT_EXPIRES_IN controla o access token.
      signOptions: { expiresIn: env.JWT_EXPIRES_IN as unknown as StringValue },
    }),
  ],
  controllers: [
    AuthController,
    // Controllers
  ],
  providers: [
    {
      provide: ISessionRepository,
      useClass: PrismaSessionRepository,
    },
    LoginService,
    LogoutService,
    GetSessionFromAccessTokenService,
    JwtStrategy,
    RedefinePasswordService,
    ListUserSessionsService,
    RevokeUserSessionService,
    // Providers
  ],
  exports: [JwtModule],
})
export class AuthModule {}
