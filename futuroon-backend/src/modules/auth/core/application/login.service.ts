import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import ms, { type StringValue } from 'ms';
import { ISessionRepository } from '../ports/session-repository.port';
import { Session } from '../domain/session.entity';
import { User } from '@/modules/users/core/domain/user.entity';

export interface LoginInput {
  user: User;
  password: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface LoginOutput {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    socialName?: string | null;
    email: string;
    mustChangePassword?: boolean;
    roles: string[];
  };
}

@Injectable()
export class LoginService {
  constructor(
    private readonly sessionRepo: ISessionRepository,
    private readonly jwtService: JwtService,
  ) {}

  async execute(input: LoginInput): Promise<LoginOutput> {
    const { user, password } = input;

    if (!user.passwordHash) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    const isPasswordValid = await compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    const refreshToken = randomUUID();
    const refreshExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN ?? '7d';

    const refreshExpiresInMs = ms(refreshExpiresIn as unknown as StringValue);

    if (typeof refreshExpiresInMs !== 'number') {
      throw new Error('JWT_REFRESH_EXPIRES_IN inválido.');
    }

    const refreshTokenExpiresAt = new Date(Date.now() + refreshExpiresInMs);

    const session = new Session({
      userId: user.id,
      refreshToken,
      expiresAt: refreshTokenExpiresAt,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
    });

    const createdSession = await this.sessionRepo.create(session);

    if (!createdSession.id) {
      throw new Error('Falha ao gerar ID da sessão.');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,

      sid: createdSession.id,
    };
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        socialName: user.socialName ?? null,
        email: user.email,
        mustChangePassword: user.mustChangePassword,
        roles: user.roles,
      },
    };
  }
}
