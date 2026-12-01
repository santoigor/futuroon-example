import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import {
  IClassRepository,
  ClassDeletionImpact,
} from '../ports/class-repository.port';
import { IEnrollmentRepository } from '../ports/enrollment-repository.port';
import { IStudentStatusRepository } from '../ports/student-status-repository.port';

@Injectable()
export class DeleteClassService {
  constructor(
    private readonly classRepository: IClassRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
    private readonly studentStatusRepository: IStudentStatusRepository,
  ) {}

  async execute(id: string, confirmed = false): Promise<void> {
    const exists = await this.classRepository.findById(id);
    if (!exists) throw new NotFoundException('Class not found');

    if (!confirmed) {
      const impact = await this.classRepository.getDeletionImpact(id);

      if (this.hasAcademicRecords(impact)) {
        throw new ConflictException(this.buildConfirmationMessage(impact));
      }
    }

    const { students } =
      await this.enrollmentRepository.listStudentsByClass(id);

    await this.enrollmentRepository.deleteAllByClass(id);
    await this.studentStatusRepository.demoteStudentsWithoutEnrollments(
      students.map((student) => student.id),
    );
    await this.classRepository.delete(id);
  }

  private hasAcademicRecords(impact: ClassDeletionImpact): boolean {
    return (
      impact.journals +
        impact.attendances +
        impact.assessments +
        impact.grades +
        impact.pedagogicalNotes >
      0
    );
  }

  private buildConfirmationMessage(impact: ClassDeletionImpact): string {
    const erased = [
      this.pluralize(impact.journals, 'diário de classe', 'diários de classe'),
      this.pluralize(
        impact.attendances,
        'registro de presença',
        'registros de presença',
      ),
      this.pluralize(
        impact.assessments,
        'avaliação lançada',
        'avaliações lançadas',
      ),
      this.pluralize(impact.grades, 'nota lançada', 'notas lançadas'),
    ].filter((item): item is string => item !== null);

    const sentences: string[] = [];

    if (erased.length > 0) {
      sentences.push(
        `Esta turma possui ${this.joinWithAnd(erased)}. Excluir a turma apagará todos esses registros permanentemente.`,
      );
    }

    const notes = this.pluralize(
      impact.pedagogicalNotes,
      'anotação pedagógica perderá o vínculo',
      'anotações pedagógicas perderão o vínculo',
    );

    if (notes) {
      const prefix = sentences.length > 0 ? 'Além disso, ' : '';
      sentences.push(
        `${prefix}${notes} com a turma (o conteúdo é preservado no histórico do aluno).`,
      );
    }

    return sentences.join(' ');
  }

  private pluralize(
    count: number,
    singular: string,
    plural: string,
  ): string | null {
    if (count <= 0) return null;

    return `${count} ${count === 1 ? singular : plural}`;
  }

  private joinWithAnd(items: string[]): string {
    if (items.length === 1) return items[0];

    return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
  }
}
