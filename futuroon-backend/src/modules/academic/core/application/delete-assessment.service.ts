import { Injectable, NotFoundException } from '@nestjs/common';
import { IAssessmentRepository } from '../ports/assessment-repository.port';

@Injectable()
export class DeleteAssessmentService {
  constructor(private readonly repo: IAssessmentRepository) {}

  async execute(id: string): Promise<void> {
    const exists = await this.repo.findById(id);
    if (!exists) throw new NotFoundException('Assessment not found');
    await this.repo.delete(id);
  }
}
