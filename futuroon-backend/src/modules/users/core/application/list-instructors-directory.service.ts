import { Injectable } from '@nestjs/common';
import {
  IUserRepository,
  InstructorDirectoryFilters,
  InstructorDirectoryResult,
} from '../ports/user-repository.port';

@Injectable()
export class ListInstructorsDirectoryService {
  constructor(private readonly repo: IUserRepository) {}

  async execute(
    filters: InstructorDirectoryFilters,
  ): Promise<InstructorDirectoryResult> {
    return this.repo.findInstructorDirectory(filters);
  }
}
