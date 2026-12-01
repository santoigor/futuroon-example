import { Injectable } from '@nestjs/common';
import { IUserRepository } from '../ports/user-repository.port';
import { User } from '../domain/user.entity';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

@Injectable()
export class ListInstructorsService {
  constructor(private readonly repo: IUserRepository) {}

  async execute(): Promise<User[]> {
    return this.repo.findByRole(UserRole.INSTRUTOR);
  }
}
