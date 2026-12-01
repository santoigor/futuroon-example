import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateStudentGradesService } from './create-student-grades.service';

describe('CreateStudentGradesService', () => {
  const repository = {
    findAssessmentOwnership: jest.fn(),
    getClassDetails: jest.fn(),
    createStudentGrades: jest.fn(),
  } as any;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve lançar erro quando grades estiver vazio', async () => {
    const service = new CreateStudentGradesService(repository);

    await expect(
      service.execute({
        assessmentId: 'assessment-id',
        grades: [],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('deve lançar erro quando score estiver fora do intervalo', async () => {
    const service = new CreateStudentGradesService(repository);

    await expect(
      service.execute({
        assessmentId: 'assessment-id',
        grades: [{ enrollmentId: 'enrollment-id', score: 120 }],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('deve lançar erro quando avaliação não existir', async () => {
    repository.findAssessmentOwnership.mockResolvedValue(null);
    const service = new CreateStudentGradesService(repository);

    await expect(
      service.execute({
        assessmentId: 'assessment-id',
        grades: [{ enrollmentId: 'enrollment-id', score: 90 }],
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('deve validar vínculo da avaliação com instrutor', async () => {
    repository.findAssessmentOwnership.mockResolvedValue({
      id: 'assessment-id',
      classId: 'class-id',
    });
    repository.getClassDetails.mockResolvedValue(null);

    const service = new CreateStudentGradesService(repository);

    await expect(
      service.execute({
        assessmentId: 'assessment-id',
        grades: [{ enrollmentId: 'enrollment-id', score: 75 }],
        instructorId: 'instrutor-id',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('deve lançar notas em lote com sucesso', async () => {
    repository.findAssessmentOwnership.mockResolvedValue({
      id: 'assessment-id',
      classId: 'class-id',
    });
    repository.getClassDetails.mockResolvedValue({ id: 'class-id' });
    repository.createStudentGrades.mockResolvedValue([
      {
        id: 'grade-id',
        classAssessmentId: 'assessment-id',
        enrollmentId: 'enrollment-id',
        score: 88,
        createdAt: new Date(),
      },
    ]);

    const service = new CreateStudentGradesService(repository);

    const result = await service.execute({
      assessmentId: 'assessment-id',
      grades: [{ enrollmentId: 'enrollment-id', score: 88 }],
      instructorId: 'instrutor-id',
    });

    expect(repository.createStudentGrades).toHaveBeenCalledWith(
      'assessment-id',
      [{ enrollmentId: 'enrollment-id', score: 88 }],
    );
    expect(result).toHaveLength(1);
  });
});
