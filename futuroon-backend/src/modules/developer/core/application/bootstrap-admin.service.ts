import { Inject, Injectable, ConflictException } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { IUserRepository } from '@/modules/users/core/ports/user-repository.port';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

export interface BootstrapAdminInput {
  email: string;
  name: string;
  socialName?: string | null;
}

export interface BootstrapAdminOutput {
  userId: string;
  email: string;
  temporaryPassword: string;
  message: string;
}

@Injectable()
export class BootstrapAdminService {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepo: IUserRepository,
  ) {}

  async execute(input: BootstrapAdminInput): Promise<BootstrapAdminOutput> {
    const admins = await this.userRepo.findByRole(UserRole.ADMIN);

    if (admins.length > 0) {
      throw new ConflictException(
        'Já existe ao menos um administrador no sistema.',
      );
    }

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
      [UserRole.ADMIN],
      true,
    );

    return {
      userId: user.id,
      email: user.email,
      temporaryPassword: generatedPassword,
      message: 'Administrador bootstrap criado com sucesso.',
    };
  }
}
