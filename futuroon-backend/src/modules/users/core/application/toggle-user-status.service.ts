import { Injectable, NotFoundException } from '@nestjs/common';
import { IUserRepository } from '../ports/user-repository.port';
import { User } from '../domain/user.entity';

@Injectable()
export class ToggleUserStatusService {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    await this.userRepository.updateUser(userId, {
      isActive: !user.isActive,
    });

    const updated = await this.userRepository.findById(userId);
    if (!updated) {
      throw new NotFoundException('Usuário não encontrado após atualização.');
    }

    return updated;
  }
}
