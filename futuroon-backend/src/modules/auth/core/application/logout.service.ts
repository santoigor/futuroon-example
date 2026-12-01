import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';

import { ISessionRepository } from '../ports/session-repository.port';

@Injectable()
export class LogoutService {
  constructor(private readonly sessionRepo: ISessionRepository) {}

  async execute(sessionId: string): Promise<void> {
    const session = await this.sessionRepo.findById(sessionId);

    if (!session) {
      throw new UnauthorizedException('Sessão inválida para logout.');
    }

    await this.sessionRepo.deleteById(sessionId);

    const sessionAfterDelete = await this.sessionRepo.findById(sessionId);

    if (sessionAfterDelete) {
      throw new InternalServerErrorException(
        'Falha ao encerrar sessão. Tente novamente.',
      );
    }
  }
}
