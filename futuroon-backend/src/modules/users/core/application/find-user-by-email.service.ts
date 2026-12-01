import { Inject, Injectable } from '@nestjs/common';
import { IUserRepository } from '../ports/user-repository.port';
import { User } from '../domain/user.entity';

@Injectable()
export class FindUserByEmailService {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepo: IUserRepository,
  ) {}

  async execute(email: string): Promise<User | null> {
    return this.userRepo.findByEmail(email);
  }
}
