import { Injectable, NotFoundException } from '@nestjs/common';
import { IClassRepository } from '../ports/class-repository.port';

@Injectable()
export class EnsureClassExistsService {
  constructor(private readonly classRepository: IClassRepository) {}

  async execute(classId: string): Promise<void> {
    const cls = await this.classRepository.findById(classId);

    if (!cls) {
      throw new NotFoundException('Class not found');
    }
  }
}
