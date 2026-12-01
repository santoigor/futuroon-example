import { Injectable, NotFoundException } from '@nestjs/common';
import { IUserRepository } from '../ports/user-repository.port';

@Injectable()
export class DeleteUserService {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    await this.userRepository.deleteById(userId);
  }
}
