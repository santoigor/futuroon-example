import { Injectable } from '@nestjs/common';
import { IUserRepository } from '../ports/user-repository.port';
import { UserProps } from '../domain/user.entity';

@Injectable()
export class UpdateUserService {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(userId: string, data: Partial<UserProps>): Promise<void> {
    await this.userRepository.updateUser(userId, data);
  }
}
