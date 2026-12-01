import { DeleteClassService } from './delete-class.service';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ClassStatus } from '../domain/enums/class-status.enum';

const noImpact = {
  enrollments: 0,
  journals: 0,
  attendances: 0,
  assessments: 0,
  grades: 0,
  pedagogicalNotes: 0,
};

function makeMocks() {
  const classRepo = {
    findById: jest.fn(),
    getDeletionImpact: jest.fn(),
    delete: jest.fn(),
  } as any;

  const enrollmentRepo = {
    listStudentsByClass: jest.fn(),
    deleteAllByClass: jest.fn(),
  } as any;

  const studentStatusRepo = {
    demoteStudentsWithoutEnrollments: jest.fn(),
  } as any;

  classRepo.findById.mockResolvedValue({ id: 'class-1' });
  classRepo.getDeletionImpact.mockResolvedValue({ ...noImpact });
  classRepo.delete.mockResolvedValue(undefined);
  enrollmentRepo.listStudentsByClass.mockResolvedValue({ students: [] });
  enrollmentRepo.deleteAllByClass.mockResolvedValue(0);
  studentStatusRepo.demoteStudentsWithoutEnrollments.mockResolvedValue(0);

  const service = new DeleteClassService(
    classRepo,
    enrollmentRepo,
    studentStatusRepo,
  );

  return { classRepo, enrollmentRepo, studentStatusRepo, service };
}

describe('DeleteClassService', () => {
  it('should delete the class when there are no academic records', async () => {
    const { classRepo, service } = makeMocks();

    await service.execute('class-1');

    expect(classRepo.delete).toHaveBeenCalledWith('class-1');
  });

  it('should read the students, remove enrollments, demote and only then delete', async () => {
    const { classRepo, enrollmentRepo, studentStatusRepo, service } =
      makeMocks();

    enrollmentRepo.listStudentsByClass.mockResolvedValue({
      students: [{ id: 'student-1' }, { id: 'student-2' }],
    });

    await service.execute('class-1');

    expect(
      studentStatusRepo.demoteStudentsWithoutEnrollments,
    ).toHaveBeenCalledWith(['student-1', 'student-2']);

    const listOrder =
      enrollmentRepo.listStudentsByClass.mock.invocationCallOrder[0];
    const deleteEnrollmentsOrder =
      enrollmentRepo.deleteAllByClass.mock.invocationCallOrder[0];
    const demoteOrder =
      studentStatusRepo.demoteStudentsWithoutEnrollments.mock
        .invocationCallOrder[0];
    const deleteClassOrder = classRepo.delete.mock.invocationCallOrder[0];

    expect(listOrder).toBeLessThan(deleteEnrollmentsOrder);
    expect(deleteEnrollmentsOrder).toBeLessThan(demoteOrder);
    expect(demoteOrder).toBeLessThan(deleteClassOrder);
  });

  it('should delete without confirmation when the class only has enrollments', async () => {
    const { classRepo, enrollmentRepo, service } = makeMocks();

    classRepo.getDeletionImpact.mockResolvedValue({
      ...noImpact,
      enrollments: 12,
    });

    await service.execute('class-1');

    expect(enrollmentRepo.deleteAllByClass).toHaveBeenCalledWith('class-1');
    expect(classRepo.delete).toHaveBeenCalledWith('class-1');
  });

  it('should require confirmation when there are academic records', async () => {
    const { classRepo, enrollmentRepo, studentStatusRepo, service } =
      makeMocks();

    classRepo.getDeletionImpact.mockResolvedValue({
      ...noImpact,
      journals: 3,
    });

    await expect(service.execute('class-1')).rejects.toThrow(ConflictException);

    expect(enrollmentRepo.deleteAllByClass).not.toHaveBeenCalled();
    expect(
      studentStatusRepo.demoteStudentsWithoutEnrollments,
    ).not.toHaveBeenCalled();
    expect(classRepo.delete).not.toHaveBeenCalled();
  });

  it('should skip the impact check when confirmed', async () => {
    const { classRepo, service } = makeMocks();

    await service.execute('class-1', true);

    expect(classRepo.getDeletionImpact).not.toHaveBeenCalled();
    expect(classRepo.delete).toHaveBeenCalledWith('class-1');
  });

  it('should throw when the class does not exist', async () => {
    const { classRepo, enrollmentRepo, service } = makeMocks();

    classRepo.findById.mockResolvedValue(null);

    await expect(service.execute('class-1')).rejects.toThrow(NotFoundException);

    expect(classRepo.getDeletionImpact).not.toHaveBeenCalled();
    expect(enrollmentRepo.deleteAllByClass).not.toHaveBeenCalled();
  });

  it.each([
    ClassStatus.PLANEJADA,
    ClassStatus.EM_ANDAMENTO,
    ClassStatus.CONCLUIDA,
    ClassStatus.CANCELADA,
  ])('should delete a class with status %s', async (status) => {
    const { classRepo, service } = makeMocks();

    classRepo.findById.mockResolvedValue({ id: 'class-1', status });

    await service.execute('class-1');

    expect(classRepo.delete).toHaveBeenCalledWith('class-1');
  });

  describe('confirmation message', () => {
    async function messageFor(impact: Partial<typeof noImpact>) {
      const { classRepo, service } = makeMocks();

      classRepo.getDeletionImpact.mockResolvedValue({ ...noImpact, ...impact });

      try {
        await service.execute('class-1');
      } catch (error) {
        return (error as ConflictException).message;
      }

      throw new Error('expected a ConflictException');
    }

    it('should be a single string listing only the non-zero counts', async () => {
      const message = await messageFor({
        journals: 3,
        attendances: 45,
        assessments: 2,
      });

      expect(typeof message).toBe('string');
      expect(message).toContain('3 diários de classe');
      expect(message).toContain('45 registros de presença');
      expect(message).toContain('2 avaliações lançadas');
      expect(message).not.toContain('nota');
      expect(message).not.toContain('anotação');
    });

    it('should use the singular form for a count of one', async () => {
      const message = await messageFor({ journals: 1 });

      expect(message).toContain('1 diário de classe');
    });

    it('should say pedagogical notes lose the link instead of being erased', async () => {
      const message = await messageFor({ pedagogicalNotes: 1 });

      expect(message).toContain('1 anotação pedagógica perderá o vínculo');
      expect(message).toContain('preservado no histórico do aluno');
    });
  });
});
