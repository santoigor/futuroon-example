import { Injectable, NotFoundException } from '@nestjs/common';
import {
  IClassRepository,
  ClassInstructorData,
} from '../ports/class-repository.port';
import { Class } from '../domain/class.entity';

export interface ClassDashboardResult {
  class: Class;
  progress: number;
  instructorName?: string;
  instructor?: ClassInstructorData;
  syllabusName?: string;
}

@Injectable()
export class GetClassDashboardService {
  constructor(private readonly repo: IClassRepository) {}

  async execute(id: string): Promise<ClassDashboardResult> {
    const data = await this.repo.findDashboardById(id);
    if (!data) throw new NotFoundException('Class not found');

    const progress = this.calculateProgress(
      data.class.startDate,
      data.class.endDate,
    );

    return {
      class: data.class,
      progress,
      instructorName: data.instructorName,
      instructor: data.instructor,
      syllabusName: data.syllabusName,
    };
  }

  private calculateProgress(startDate: Date, endDate: Date): number {
    const now = new Date();
    const start = startDate.getTime();
    const end = endDate.getTime();
    if (end <= start) return 0;
    if (now.getTime() <= start) return 0;
    if (now.getTime() >= end) return 100;

    const ratio = (now.getTime() - start) / (end - start);
    return Math.round(ratio * 100);
  }
}
