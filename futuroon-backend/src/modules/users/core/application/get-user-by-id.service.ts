import { Injectable, NotFoundException } from '@nestjs/common';
import { IUserRepository } from '../ports/user-repository.port';
import { User } from '../domain/user.entity';
import { UserInfoDto } from './dtos/user-info.dto';

@Injectable()
export class GetUserByIdService {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<Omit<User, 'passwordHash'>> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuário não consta no banco.');
    }

    return new UserInfoDto(user) as Omit<User, 'passwordHash'>;
  }
}
