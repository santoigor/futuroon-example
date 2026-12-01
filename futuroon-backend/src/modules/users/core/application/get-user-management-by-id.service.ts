import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { IUserRepository } from '../ports/user-repository.port';
import { User } from '../domain/user.entity';
import {
  isCoordinatorRole,
  canCoordinatorViewRoles,
} from '../utils/roles.utils';

@Injectable()
export class GetUserManagementByIdService {
  constructor(private readonly userRepository: IUserRepository) {}

  private isCoordinator(requesterRoles?: string[]): boolean {
    return isCoordinatorRole(requesterRoles);
  }

  private canCoordinatorView(user: User): boolean {
    return canCoordinatorViewRoles(user.roles);
  }

  async execute(userId: string, requesterRoles?: string[]): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuário não consta no banco.');
    }

    if (this.isCoordinator(requesterRoles) && !this.canCoordinatorView(user)) {
      throw new ForbiddenException(
        'Coordenador não pode visualizar detalhes deste usuário.',
      );
    }

    return user;
  }
}
