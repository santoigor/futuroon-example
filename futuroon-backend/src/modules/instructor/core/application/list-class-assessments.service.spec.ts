import { ListClassAssessmentsService } from './list-class-assessments.service';

describe('ListClassAssessmentsService', () => {
  it('deve delegar para o repositório', async () => {
    const repository = {
      listClassAssessments: jest.fn().mockResolvedValue([]),
    } as any;

    const service = new ListClassAssessmentsService(repository);

    await service.execute({
      classId: 'class-id',
      instructorId: 'instrutor-id',
    });

    expect(repository.listClassAssessments).toHaveBeenCalledWith(
      'class-id',
      'instrutor-id',
    );
  });
});
