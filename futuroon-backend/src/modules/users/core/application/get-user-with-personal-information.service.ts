import { Injectable, NotFoundException } from '@nestjs/common';
import { GetUserByIdService } from './get-user-by-id.service';
import { User } from '../domain/user.entity';

@Injectable()
export class GetUserWithPersonalInformationService {
  constructor(private readonly getUserById: GetUserByIdService) {}

  async execute(userId: string): Promise<User> {
    const user = await this.getUserById.execute(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.personalInformationId) {
      throw new NotFoundException('Perfil não encontrado para este usuário.');
    }

    return user as User;
  }
}
