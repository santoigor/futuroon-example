import { ListAssessmentGradesService } from './list-assessment-grades.service';

describe('ListAssessmentGradesService', () => {
  it('deve delegar para o repositório', async () => {
    const repository = {
      listAssessmentGrades: jest.fn().mockResolvedValue([]),
    } as any;

    const service = new ListAssessmentGradesService(repository);

    await service.execute({
      assessmentId: 'assessment-id',
      instructorId: 'instrutor-id',
    });

    expect(repository.listAssessmentGrades).toHaveBeenCalledWith(
      'assessment-id',
      'instrutor-id',
    );
  });
});
