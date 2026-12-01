import { Injectable, NotFoundException } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { IUserRepository } from '../ports/user-repository.port';
import { User } from '../domain/user.entity';
import { UserRole } from '../../../permissions/core/domain/enums/user-role.enum';

export interface UpdateUserRolesInput {
  roles: UserRole[];
}

@Injectable()
export class UpdateUserRolesService {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(userId: string, input: UpdateUserRolesInput): Promise<User> {
    // Verify user exists
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    // Update the user's roles
    await this.userRepository.updateRoles(userId, input.roles);

    // Fetch and return the updated user
    const updatedUser = await this.userRepository.findById(userId);
    if (!updatedUser) {
      throw new NotFoundException('Usuário não encontrado após atualização.');
    }

    return updatedUser;
  }
}
