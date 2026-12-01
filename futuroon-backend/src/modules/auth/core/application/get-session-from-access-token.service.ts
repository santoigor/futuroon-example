import { Injectable, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { ISessionRepository } from '../ports/session-repository.port';
import { Session } from '../domain/session.entity';

@Injectable()
export class GetSessionFromAccessTokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly sessionRepo: ISessionRepository,
  ) {}

  async execute(
    accessToken: string,
    ipAddress: string,
    userAgent: string,
  ): Promise<Session> {
    if (!accessToken) {
      throw new NotFoundException(
        'Sessão não encontrada para o token de acesso fornecido.',
      );
    }

    let payload: Record<string, unknown>;
    try {
      payload =
        await this.jwtService.verifyAsync<Record<string, unknown>>(accessToken);
    } catch {
      throw new NotFoundException(
        'Sessão não encontrada para o token de acesso fornecido.',
      );
    }

    const sub = payload.sub;

    if (typeof sub !== 'string' || !sub) {
      throw new NotFoundException(
        'Sessão não encontrada para o token de acesso fornecido.',
      );
    }

    const session = await this.sessionRepo.findByUserIdAndIpAndUserAgent(
      sub,
      ipAddress,
      userAgent,
    );

    if (!session) {
      throw new NotFoundException(
        'Sessão não encontrada para o token de acesso fornecido.',
      );
    }

    return session;
  }
}
