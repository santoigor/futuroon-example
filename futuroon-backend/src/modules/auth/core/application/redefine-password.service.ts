import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { hash } from 'bcryptjs';
import { IUserRepository } from '@/modules/users/core/ports/user-repository.port';

interface RedefinePasswordInput {
  userId: string;
  newPassword: string;
}

@Injectable()
export class RedefinePasswordService {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(input: RedefinePasswordInput): Promise<void> {
    if (!input.userId) {
      throw new NotFoundException('Usuário não encontrado.');
    }
    if (!input.newPassword || input.newPassword.length < 8) {
      throw new BadRequestException('Senha inválida.');
    }
    const passwordHash = await hash(input.newPassword, 6);
    await this.userRepo.updatePassword(input.userId, passwordHash, false);
  }
}
