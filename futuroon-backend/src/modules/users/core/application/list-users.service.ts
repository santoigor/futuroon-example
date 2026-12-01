import { Injectable, Inject } from '@nestjs/common';
import { User } from '../domain/user.entity';
import {
  IUserRepository,
  UserListFilters,
} from '../ports/user-repository.port';
import {
  isCoordinatorRole,
  canCoordinatorViewRoles,
  COORDINATOR_VISIBLE_ROLES,
} from '../utils/roles.utils';

@Injectable()
export class ListUsersService {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepo: IUserRepository,
  ) {}

  private isCoordinator(requesterRoles?: string[]): boolean {
    return isCoordinatorRole(requesterRoles);
  }

  private canCoordinatorView(user: User): boolean {
    return canCoordinatorViewRoles(user.roles);
  }
  async execute(
    filters?: UserListFilters,
    requesterRoles?: string[],
  ): Promise<User[]> {
    const users = filters
      ? await this.userRepo.findAllWithFilters(filters)
      : await this.userRepo.findAll();

    if (!this.isCoordinator(requesterRoles)) {
      return users;
    }

    if (filters?.role && !COORDINATOR_VISIBLE_ROLES.has(filters.role)) {
      return [];
    }

    return users.filter((user) => this.canCoordinatorView(user));
  }
}
