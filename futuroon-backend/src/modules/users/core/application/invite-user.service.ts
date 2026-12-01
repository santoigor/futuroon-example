import { Inject, Injectable, ConflictException } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { randomBytes } from 'node:crypto'; // 👈 Importamos o crypto nativo
import { IUserRepository } from '../ports/user-repository.port';
import { UserRole } from '../../../permissions/core/domain/enums/user-role.enum';

export interface InviteUserInput {
  email: string;
  name: string;
  socialName?: string | null;
  roles: UserRole[];
}

export interface InviteUserOutput {
  userId: string;
  email: string;
  temporaryPassword: string;
  message: string;
}

@Injectable()
export class InviteUserService {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepo: IUserRepository,
  ) {}

  async execute(input: InviteUserInput): Promise<InviteUserOutput> {
    const userExists = await this.userRepo.findByEmail(input.email);

    if (userExists) {
      throw new ConflictException('Usuário já cadastrado no sistema.');
    }

    const generatedPassword = randomBytes(8).toString('hex');

    const passwordHash = await hash(generatedPassword, 6);

    const user = await this.userRepo.createInvite(
      input.email,
      input.name,
      input.socialName,
      passwordHash,
      input.roles,
      true,
    );

    return {
      userId: user.id,
      email: user.email,
      temporaryPassword: generatedPassword,
      message: `Usuário criado com sucesso. Entregue as credenciais para ${user.name}.`,
    };
  }
}
