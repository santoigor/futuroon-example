import { Injectable, Inject } from '@nestjs/common';
import { User } from '../domain/user.entity';
import { IUserRepository } from '../ports/user-repository.port';

@Injectable()
export class ListPendingUsersService {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepo: IUserRepository,
  ) {}

  async execute(): Promise<User[]> {
    return this.userRepo.findPending();
  }
}
