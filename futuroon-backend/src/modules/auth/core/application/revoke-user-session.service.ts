import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ISessionRepository } from '../ports/session-repository.port';

export interface RevokeUserSessionInput {
  userId: string;
  currentSessionId: string;
  targetSessionId: string;
}

@Injectable()
export class RevokeUserSessionService {
  constructor(private readonly sessionRepo: ISessionRepository) {}

  async execute(input: RevokeUserSessionInput): Promise<void> {
    const { userId, currentSessionId, targetSessionId } = input;

    if (!userId || !currentSessionId || !targetSessionId) {
      throw new BadRequestException('Parâmetros obrigatórios não informados.');
    }

    const sessions = await this.sessionRepo.findAllByUserId(userId);

    if (sessions.length === 0) {
      throw new NotFoundException('Nenhuma sessão encontrada para o usuário.');
    }

    const oldestSession = sessions.reduce((oldest, current) =>
      current.createdAt < oldest.createdAt ? current : oldest,
    );

    if (!oldestSession.id) {
      throw new NotFoundException('Sessão mais antiga não encontrada.');
    }

    if (oldestSession.id !== currentSessionId) {
      throw new ForbiddenException(
        'Esta sessão não tem permissão para encerrar as outras sessões.',
      );
    }

    if (targetSessionId === oldestSession.id) {
      throw new BadRequestException(
        'A sessão mais antiga não pode ser encerrada por este endpoint.',
      );
    }

    const targetSession = sessions.find(
      (session) => session.id === targetSessionId,
    );

    if (!targetSession) {
      throw new NotFoundException('Sessão alvo não encontrada.');
    }

    await this.sessionRepo.deleteById(targetSessionId);
  }
}
