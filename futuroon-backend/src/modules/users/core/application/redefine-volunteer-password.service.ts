import { Injectable, NotFoundException } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { IUserRepository } from '../ports/user-repository.port';

interface RedefineVolunteerPasswordInput {
  userId: string;
}

export interface RedefineVolunteerPasswordOutput {
  temporaryPassword: string;
  message: string;
}

@Injectable()
export class RedefineVolunteerPasswordService {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(
    input: RedefineVolunteerPasswordInput,
  ): Promise<RedefineVolunteerPasswordOutput> {
    const user = await this.userRepository.findById(input.userId);

    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const temporaryPassword = randomBytes(8).toString('hex');
    const passwordHash = await hash(temporaryPassword, 6);

    await this.userRepository.updatePassword(input.userId, passwordHash, true);

    return {
      temporaryPassword,
      message:
        'Senha redefinida com sucesso. Entregue as credenciais ao usuário.',
    };
  }
}
