import { Injectable, NotFoundException } from '@nestjs/common';
import {
  IClassRepository,
  UpdateClassInput,
} from '../ports/class-repository.port';
import { Class } from '../domain/class.entity';

@Injectable()
export class UpdateClassService {
  constructor(private readonly repo: IClassRepository) {}

  async execute(id: string, input: UpdateClassInput): Promise<Class> {
    const exists = await this.repo.findById(id);
    if (!exists) throw new NotFoundException('Class not found');
    return this.repo.update(id, input);
  }
}
