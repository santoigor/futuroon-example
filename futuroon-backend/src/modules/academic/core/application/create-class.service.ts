import { Injectable } from '@nestjs/common';
import {
  IClassRepository,
  CreateClassInput,
} from '../ports/class-repository.port';
import { Class } from '../domain/class.entity';

@Injectable()
export class CreateClassService {
  constructor(private readonly repo: IClassRepository) {}

  async execute(input: CreateClassInput): Promise<Class> {
    return this.repo.create(input);
  }
}
