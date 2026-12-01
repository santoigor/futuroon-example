import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ISessionRepository } from '../ports/session-repository.port';

export interface ListUserSessionsInput {
  userId: string;
  currentSessionId: string;
}

export interface SessionSummary {
  id: string;
  userName: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
  isCurrent: boolean;
  isOldest: boolean;
  canTerminate: boolean;
}

export interface ListUserSessionsResult {
  sessions: SessionSummary[];
}

@Injectable()
export class ListUserSessionsService {
  constructor(private readonly sessionRepo: ISessionRepository) {}

  async execute(input: ListUserSessionsInput): Promise<ListUserSessionsResult> {
    const { userId, currentSessionId } = input;

    if (!userId || !currentSessionId) {
      throw new BadRequestException('Usuário e sessão atual são obrigatórios.');
    }

    const sessions = await this.sessionRepo.findAllByUserId(userId);

    if (sessions.length === 0) {
      return { sessions: [] };
    }

    const oldestSession = sessions.reduce((oldest, current) =>
      current.createdAt < oldest.createdAt ? current : oldest,
    );

    if (!oldestSession.id) {
      throw new NotFoundException('Sessão mais antiga não encontrada.');
    }

    const currentSession = sessions.find(
      (session) => session.id === currentSessionId,
    );

    if (!currentSession) {
      throw new NotFoundException('Sessão atual não encontrada.');
    }

    const isOldestCurrent = oldestSession.id === currentSessionId;

    const result = sessions
      .filter((session) => Boolean(session.id))
      .map((session) => ({
        id: session.id as string,
        userName: session.userName ?? null,
        ipAddress: session.ipAddress ?? null,
        userAgent: session.userAgent ?? null,
        createdAt: session.createdAt,
        isCurrent: session.id === currentSessionId,
        isOldest: session.id === oldestSession.id,
        canTerminate: isOldestCurrent && session.id !== oldestSession.id,
      }));

    return { sessions: result };
  }
}
