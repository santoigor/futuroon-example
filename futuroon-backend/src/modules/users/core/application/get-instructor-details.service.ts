import { Injectable, NotFoundException } from '@nestjs/common';
import {
  IUserRepository,
  InstructorDetailsResult,
} from '../ports/user-repository.port';

@Injectable()
export class GetInstructorDetailsService {
  constructor(private readonly repo: IUserRepository) {}

  async execute(userId: string): Promise<InstructorDetailsResult> {
    const instructor = await this.repo.findInstructorDetails(userId);

    if (!instructor) {
      throw new NotFoundException('Instrutor não consta no banco.');
    }

    return instructor;
  }
}
