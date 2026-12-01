import { Injectable } from '@nestjs/common';
import {
  IInstructorRepository,
  InstructorDashboardResult,
} from '../ports/instructor-repository.port';

@Injectable()
export class GetInstructorDashboardService {
  constructor(private readonly repository: IInstructorRepository) {}

  async execute(instructorId?: string): Promise<InstructorDashboardResult> {
    return this.repository.getDashboard(instructorId);
  }
}
