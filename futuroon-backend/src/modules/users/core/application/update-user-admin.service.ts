import { Injectable, NotFoundException } from '@nestjs/common';
import { IUserRepository } from '../ports/user-repository.port';
import { IPersonalInformationRepository } from '../ports/personal-information-repository.port';
import { PersonalInformation } from '../domain/personal-information.entity';
import { User } from '../domain/user.entity';

export interface UpdateUserAdminInput {
  name: string;
  email: string;
  cpf: string;
  phone?: string;
}

@Injectable()
export class UpdateUserAdminService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly personalInformationRepository: IPersonalInformationRepository,
  ) {}

  async execute(userId: string, input: UpdateUserAdminInput): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    await this.userRepository.updateUser(userId, {
      name: input.name,
      email: input.email,
      phone: input.phone ?? null,
    });

    const personalInformationId = await this.upsertCpf(user, input.cpf);

    if (
      personalInformationId &&
      personalInformationId !== user.personalInformationId
    ) {
      await this.userRepository.updateUser(userId, {
        personalInformationId,
      });
    }

    const updatedUser = await this.userRepository.findById(userId);
    if (!updatedUser) {
      throw new NotFoundException('Usuário não encontrado após atualização.');
    }

    return updatedUser;
  }

  private async upsertCpf(user: User, cpf: string): Promise<string> {
    if (user.personalInformationId) {
      const existing = await this.personalInformationRepository.findById(
        user.personalInformationId,
      );

      if (existing) {
        existing.cpf = cpf;
        const updated =
          await this.personalInformationRepository.update(existing);
        return updated.id!;
      }
    }

    const created = await this.personalInformationRepository.create(
      new PersonalInformation({ cpf }),
    );

    return created.id!;
  }
}
