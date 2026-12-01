import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { IClassRepository } from '../ports/class-repository.port';
import { ClassStatus } from '../domain/enums/class-status.enum';
import { Class } from '../domain/class.entity';

@Injectable()
export class UpdateClassStatusService {
  constructor(private readonly repo: IClassRepository) {}

  async execute(id: string, status: ClassStatus): Promise<Class> {
    const exists = await this.repo.findById(id);
    if (!exists) throw new NotFoundException('Class not found');

    if (!this.isTransitionAllowed(exists.status, status)) {
      throw new BadRequestException('Invalid class status transition');
    }

    return this.repo.updateStatus(id, status);
  }

  private isTransitionAllowed(
    current: ClassStatus,
    next: ClassStatus,
  ): boolean {
    if (current === next) return true;

    const allowed: Record<ClassStatus, ClassStatus[]> = {
      [ClassStatus.PLANEJADA]: [
        ClassStatus.EM_ANDAMENTO,
        ClassStatus.CANCELADA,
      ],
      [ClassStatus.EM_ANDAMENTO]: [
        ClassStatus.CONCLUIDA,
        ClassStatus.CANCELADA,
      ],
      [ClassStatus.CONCLUIDA]: [],
      [ClassStatus.CANCELADA]: [],
    };

    return allowed[current]?.includes(next) ?? false;
  }
}
