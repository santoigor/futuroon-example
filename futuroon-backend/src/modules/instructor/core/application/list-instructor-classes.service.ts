import { Injectable } from '@nestjs/common';
import { ClassStatus } from '@/modules/academic/core/domain/enums/class-status.enum';
import { InstructorClassStatusFilter } from '../domain/enums/instructor-class-status-filter.enum';
import {
  IInstructorRepository,
  InstructorClassListItem,
} from '../ports/instructor-repository.port';

@Injectable()
export class ListInstructorClassesService {
  constructor(private readonly repository: IInstructorRepository) {}

  private mapStatus(
    status?: InstructorClassStatusFilter,
  ): ClassStatus | undefined {
    if (!status) return undefined;
    if (status === InstructorClassStatusFilter.PLANEJADA) {
      return ClassStatus.PLANEJADA;
    }
    if (status === InstructorClassStatusFilter.EM_ANDAMENTO) {
      return ClassStatus.EM_ANDAMENTO;
    }
    if (status === InstructorClassStatusFilter.FINALIZADA) {
      return ClassStatus.CONCLUIDA;
    }

    return undefined;
  }

  async execute(params: {
    instructorId?: string;
    status?: InstructorClassStatusFilter;
  }): Promise<InstructorClassListItem[]> {
    return this.repository.listClasses(
      params.instructorId,
      this.mapStatus(params.status),
    );
  }
}
