import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { env } from '@/env';
import type { Request } from 'express';

import { ISessionRepository } from '@/modules/auth/core/ports/session-repository.port';

export interface TokenPayload {
  sub: string;
  email: string;
  roles: string[];
  sid: string;
}

export interface UserPayload {
  id: string;
  email: string;
  roles: string[];
  sessionId: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly sessionRepo: ISessionRepository) {
    super({
      // Extrai o token do header 'Authorization: Bearer ...'
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: env.JWT_SECRET, // Usa a chave do .env para validar assinatura
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: TokenPayload) {
    if (!payload.sid) {
      throw new UnauthorizedException('Token structure invalid (missing sid)');
    }

    const session = await this.sessionRepo.findById(payload.sid);

    if (!session) {
      throw new UnauthorizedException('Invalid or revoked session.');
    }

    return {
      id: payload.sub,
      email: payload.email,
      roles: payload.roles,
      sessionId: payload.sid,
    };
  }
}
